import * as React from 'react';

import { Faction, ReceivedResponse } from '@csegames/library/dist/chat/generated/uce-chat-v3';
import { ChatLine } from '../ChatLine';
import { ChatScope, isChatScope } from '@csegames/library/dist/camelotunchained/game/types/ChatTypes';
import { allChatScopeDisplayData, getCSSProperties } from '../ChatScopes';
import { getStringTableValue, StringIDGeneralUnnamed } from '../../../helpers/stringTableHelpers';
import { RootState, store } from '../../../redux/store';
import { CONTEXT_MENU_SEPARATOR, ContextMenuItem, showContextMenu } from '../../../redux/contextMenuSlice';
import { callCreateInvitation } from '../../../helpers/rest/warbandsRestCalls';
import { GroupPermission } from '@csegames/library/dist/_baseGame/types/GroupPermission';
import { callCreateGuildInvitation } from '../../../helpers/rest/guildsRestCalls';
import {
  getCanSendPartyInvites,
  getDoesAccountHaveGuildPermission,
  getIsCharacterInGroup,
  StringIDUnitFrameContextInviteGuild,
  StringIDUnitFrameContextInviteParty,
  StringIDUnitFrameContextInviteWarband
} from '../../../helpers/characterHelpers';
import {
  showAddFriendFoeModal,
  StringIDFriendFoeAddFoeToList,
  StringIDFriendFoeAddFriendToList
} from '../../social/AddFriendFoeDialog';

const SenderName = 'HUD-Chat-SenderName';
const SenderNameInteractive = 'HUD-Chat-SenderName interactive';
const ChatFactionIcon = 'HUD-Chat-FactionIcon';

import emote_shield_art from '../../../../images/chat/cse_emoticons/emote_shieldArthurian.png';
import emote_shield_tdd from '../../../../images/chat/cse_emoticons/emote_shieldTuatha.png';
import emote_shield_vik from '../../../../images/chat/cse_emoticons/emote_shieldViking.png';

const factionIcon: Record<Faction, string | null> = {
  [Faction.Factionless]: null,
  [Faction.Arthurian]: emote_shield_art,
  [Faction.TDD]: emote_shield_tdd,
  [Faction.Viking]: emote_shield_vik
};

export class ChatLineMessage extends ChatLine {
  constructor(
    scope: ChatScope,
    readonly message: ReceivedResponse,
    readonly segments: React.ReactChild[],
    private readonly startWhisper: (name: string) => void
  ) {
    super(scope, message.sentAt);
  }

  render(): React.ReactChild {
    // Not this.scope: a scope the UI doesn't know yet should read Unnamed, not Say.
    const roomScope = this.message.room.scope;
    const scopeDisplayData = isChatScope(roomScope) ? allChatScopeDisplayData[roomScope] : undefined;

    let icon: React.ReactChild | null = null;
    if (scopeDisplayData?.showFaction ?? false) {
      const url = factionIcon[this.message.senderFaction];
      if (url) {
        icon = <img src={url} className={ChatFactionIcon} />;
      }
    }

    const scopeName = getStringTableValue(
      scopeDisplayData?.nameStringID ?? StringIDGeneralUnnamed,
      store.getState().stringTable.stringTable
    );

    const myCharacters = store.getState().characters.characters;
    const shouldBeSelectable = this.message.isPlayer && !myCharacters.some((c) => c.id === this.message.senderID);

    const senderClass = shouldBeSelectable ? SenderNameInteractive : SenderName;

    return (
      <div key={this.id} style={getCSSProperties(this.scope)}>
        <span>{`<${scopeName}> [`}</span>
        {icon}
        <span className={senderClass} onMouseDown={shouldBeSelectable ? (e) => this.handleNameMouseDown(e) : undefined}>
          {this.message.senderName}
        </span>
        <span>{`]:\xa0`}</span>
        <span>{this.segments}</span>
      </div>
    );
  }

  public isFromAccounts(accountIDs: string[]): boolean {
    return accountIDs.includes(this.message.accountID);
  }

  private handleNameMouseDown(e: React.MouseEvent): void {
    const state = store.getState();
    const self = state.entities.self;
    // No actions on your own characters (current or any alt on your account).
    if (
      this.message.senderID === self.characterID ||
      state.characters.characters.some((c) => c.id === this.message.senderID)
    ) {
      return;
    }
    const canFactionsInteract = !this.message.senderFaction || this.message.senderFaction === self.faction;

    // Left click opens a whisper to this player.
    if (e.button === 0) {
      if (!canFactionsInteract) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      this.startWhisper(this.message.senderName);
      return;
    }

    // Right click opens the player menu. Coherent does not reliably fire onContextMenu, so we detect the button here.
    if (e.button !== 2) {
      return;
    }

    store.dispatch(
      showContextMenu({
        id: `ChatSenderMenu:${this.id}`,
        content: this.getSenderMenuItems(state, canFactionsInteract),
        mouseX: e.clientX,
        mouseY: e.clientY
      })
    );
    e.stopPropagation();
  }

  private getSenderMenuItems(state: RootState, canFactionsInteract: boolean): ContextMenuItem[] {
    const stringTable = state.stringTable.stringTable;
    const items: ContextMenuItem[] = [];
    const self = state.entities.self;

    if (canFactionsInteract) {
      if (
        getCanSendPartyInvites(self.characterID, state.party, state.warband) &&
        !getIsCharacterInGroup(this.message.senderID, state.party, state.warband)
      ) {
        items.push({
          title: getStringTableValue(
            (state.warband.groupID?.length ?? 0) > 0
              ? StringIDUnitFrameContextInviteWarband
              : StringIDUnitFrameContextInviteParty,
            stringTable
          ),
          onClick: (dispatch) => dispatch(callCreateInvitation(this.message.senderID))
        });
      }
      if (
        getDoesAccountHaveGuildPermission(self.accountID, state.guild, GroupPermission.Invite) &&
        state.guild.members.every((m) => m.accountID !== this.message.accountID)
      ) {
        items.push({
          title: getStringTableValue(StringIDUnitFrameContextInviteGuild, stringTable),
          onClick: (dispatch) => dispatch(callCreateGuildInvitation(this.message.accountID))
        });
      }

      const isAlreadyFriend =
        state.social.friends.friends?.some((friend) => friend?.account?.id === this.message.accountID) ?? false;
      if (!isAlreadyFriend) {
        items.push({
          title: getStringTableValue(StringIDFriendFoeAddFriendToList, stringTable),
          onClick: (dispatch) => showAddFriendFoeModal(dispatch, stringTable, { initialName: this.message.senderName })
        });
      }
    }

    if (items.length > 0) {
      items.push(CONTEXT_MENU_SEPARATOR);
    }
    // Block works across any two factions (say/shout).
    items.push({
      title: getStringTableValue(StringIDFriendFoeAddFoeToList, stringTable),
      onClick: (dispatch) =>
        showAddFriendFoeModal(dispatch, stringTable, { isFoe: true, initialName: this.message.senderName })
    });

    return items;
  }
}
