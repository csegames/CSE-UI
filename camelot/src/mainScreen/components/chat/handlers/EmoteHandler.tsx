import * as React from 'react';

import { EmbedHandler } from '@csegames/library/dist/chat/EmbedHandler';
import { EmbedRecord } from '@csegames/library/dist/chat/generated/uce-chat-v3';
import { isString } from '@csegames/library/dist/_baseGame/jsonUtils';

import emote_shield_art from '../../../../images/chat/cse_emoticons/emote_shieldArthurian.png';
import emote_shield_tdd from '../../../../images/chat/cse_emoticons/emote_shieldTuatha.png';
import emote_shield_vik from '../../../../images/chat/cse_emoticons/emote_shieldViking.png';

import angry2 from '../../../../images/chat/emoji/angry2.svg';
import baffled2 from '../../../../images/chat/emoji/baffled2.svg';
import confused2 from '../../../../images/chat/emoji/confused2.svg';
import cool2 from '../../../../images/chat/emoji/cool2.svg';
import crying2 from '../../../../images/chat/emoji/crying2.svg';
import evil2 from '../../../../images/chat/emoji/evil2.svg';
import frustrated2 from '../../../../images/chat/emoji/frustrated2.svg';
import grin2 from '../../../../images/chat/emoji/grin2.svg';
import happy2 from '../../../../images/chat/emoji/happy2.svg';
import hipster2 from '../../../../images/chat/emoji/hipster2.svg';
import neutral2 from '../../../../images/chat/emoji/neutral2.svg';
import sad2 from '../../../../images/chat/emoji/sad2.svg';
import shocked2 from '../../../../images/chat/emoji/shocked2.svg';
import sleepy2 from '../../../../images/chat/emoji/sleepy2.svg';
import smile2 from '../../../../images/chat/emoji/smile2.svg';
import tongue2 from '../../../../images/chat/emoji/tongue2.svg';
import wink2 from '../../../../images/chat/emoji/wink2.svg';
import wondering2 from '../../../../images/chat/emoji/wondering2.svg';

const ChatEmoteImage = 'HUD-Chat-EmoteImage';

export const emoteImages: Record<string, string> = {
  art: emote_shield_art,
  tdd: emote_shield_tdd,
  vik: emote_shield_vik,
  angry: angry2,
  baffled: baffled2,
  confused: confused2,
  cool: cool2,
  cry: crying2,
  evil: evil2,
  frustrated: frustrated2,
  grin: grin2,
  happy: happy2,
  hipster: hipster2,
  neutral: neutral2,
  sad: sad2,
  shocked: shocked2,
  sleepy: sleepy2,
  smile: smile2,
  tongue: tongue2,
  wink: wink2,
  wondering: wondering2
};

// What players type to send an emote, e.g. :smile:
export function getEmoteCode(name: string): string {
  return `:${name}:`;
}

export class EmoteHandler implements EmbedHandler<React.ReactChild> {
  public readonly name = 'emote';

  // TODO : allow sender's faction to determine which icon to display
  // for 'love' and 'shield' icons

  render(embed: EmbedRecord): React.ReactChild | null {
    console.log(embed);
    const emote = embed.data['name'];
    if (!isString(emote)) return null;
    const url = emoteImages[emote];
    console.log(emote, url);
    return url ? <img className={ChatEmoteImage} src={url} /> : getEmoteCode(emote);
  }
}
