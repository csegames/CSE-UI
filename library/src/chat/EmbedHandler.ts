import { EmbedRecord } from './generated/uce-chat-v3';
import { MessageContext } from './MessageContext';

export interface EmbedHandler<T> {
  readonly name: string;
  render(embed: EmbedRecord, ctx: MessageContext): T | null;
}
