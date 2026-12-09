import { CharacterID, Faction, RoomRecord } from './generated/uce-chat-v3';

export interface MessageContext {
  sentAt: number;
  senderID: CharacterID;
  senderName: string;
  senderFaction: Faction;
  room: RoomRecord;
}
