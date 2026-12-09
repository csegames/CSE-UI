import { EmbedHandler } from '@csegames/library/dist/chat/EmbedHandler';
import { EmbedRecord } from '@csegames/library/dist/chat/generated/uce-chat-v3';
import { MessageContext } from '@csegames/library/dist/chat/MessageContext';

export class EmoteHandler implements EmbedHandler<React.ReactChild> {
  public readonly name = 'emote';

  render(embed: EmbedRecord, ctx: MessageContext): React.ReactChild | null {
    return `:${embed.data['name']}:`;
  }
}
