/*
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */
import { ExternalDataSource } from '../redux/externalDataSource';
import { ListenerHandle } from '@csegames/library/dist/_baseGame/listenerHandle';
import { WithWebInterface } from '../redux/withWebInterface';
import {
  friendsSubscription,
  FriendsSubscriptionResult,
  socialQuery,
  SocialQueryResult,
  socialSubscription,
  SocialSubscriptionResult
} from './socialGraphQLConstants';
import { updateFriends, updateSocialSettings } from '../redux/socialSlice';
import { FriendInvite, SocialSettings } from '@csegames/library/dist/camelotunchained/graphql/schema';
import { UserInteractions } from '@csegames/library/dist/chat/generated/uce-chat-v3';
import { chatHistory } from '../components/chat/ChatHistory';

function isReceivedFriendInvite(invite: FriendInvite, selfAccountID: string): boolean {
  return invite.from?.id !== selfAccountID;
}

export function splitFriendInvites(invites: FriendInvite[], selfAccountID: string): [FriendInvite[], FriendInvite[]] {
  const invitesSent: FriendInvite[] = [];
  const invitesReceived: FriendInvite[] = [];

  invites.forEach((invite) => {
    if (isReceivedFriendInvite(invite!, selfAccountID)) {
      invitesReceived.push(invite!);
    } else {
      invitesSent.push(invite!);
    }
  });

  return [invitesSent, invitesReceived];
}

// Doesn't allocate, since the nav menu checks this on every store update.
export function hasReceivedFriendInvites(invites: (FriendInvite | null)[] | null, selfAccountID: string): boolean {
  return invites?.some((invite) => !!invite && isReceivedFriendInvite(invite, selfAccountID)) ?? false;
}

export class SocialService extends WithWebInterface(ExternalDataSource) {
  protected async bind(): Promise<ListenerHandle[]> {
    return Promise.resolve([
      await this.query<SocialQueryResult>(
        { operationName: 'socialQuery', query: socialQuery },
        this.handleSocialQuery.bind(this)
      ),
      await this.subscribe<SocialSubscriptionResult>(
        { operationName: 'social', query: socialSubscription },
        this.handleSocialUpdate.bind(this)
      ),
      await this.subscribe<FriendsSubscriptionResult>(
        { operationName: 'friends', query: friendsSubscription },
        this.handleFriendsUpdate.bind(this)
      )
    ]);
  }

  private handleSocialQuery(result: SocialQueryResult): void {
    if (result.social) this.onSettingsUpdate(result.social);
    if (result.friends) this.dispatch(updateFriends(result.friends));
  }

  private handleSocialUpdate(result: SocialSubscriptionResult): void {
    if (result.social) this.onSettingsUpdate(result.social);
  }

  private handleFriendsUpdate(result: FriendsSubscriptionResult): void {
    if (result.friends) this.dispatch(updateFriends(result.friends));
  }

  private onSettingsUpdate(settings: SocialSettings): void {
    this.dispatch(updateSocialSettings(settings));
    const toMute = [];
    for (const override of settings?.overrides ?? []) {
      if ((override?.blocked ?? UserInteractions.None) & UserInteractions.Chat && override?.account?.id) {
        // relatively fast to check as long as there are no actual matches
        toMute.push(override.account.id);
      }
    }
    if (toMute.length) {
      chatHistory.removeLinesFromAccounts(toMute);
    }
  }
}
