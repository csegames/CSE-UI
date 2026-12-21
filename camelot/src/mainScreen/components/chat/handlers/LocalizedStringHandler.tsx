import * as React from 'react';

import { EmbedHandler } from '@csegames/library/dist/chat/EmbedHandler';
import { EmbedRecord } from '@csegames/library/dist/chat/generated/uce-chat-v3';
import { store } from '../../../redux/store';
import { getStringTableValue } from '../../../helpers/stringTableHelpers';

export class LocalizedStringHandler implements EmbedHandler<React.ReactChild> {
  public readonly name = 'loc-string';

  render(embed: EmbedRecord): React.ReactChild | null {
    const slug = embed.data['id'];
    return slug ? getStringTableValue(slug, store.getState().stringTable.stringTable) : null;
  }
}
