import * as React from 'react';

import { isItem } from '@csegames/library/dist/camelotunchained/game/types/Items';
import { EmbedHandler } from '@csegames/library/dist/chat/EmbedHandler';
import { EmbedRecord } from '@csegames/library/dist/chat/generated/uce-chat-v3';
import { ItemTooltip } from '../../items/ItemTooltip';
import { TooltipSource } from '../../TooltipSource';
import { store } from '../../../redux/store';

const ChatItemLink = 'HUD-Chat-ItemLink';
const ChatItemLinkTooltip = 'HUD-Chat-ItemLinkTooltip';

const badItem = <span className={ChatItemLink}>'???'</span>;

export class ItemHandler implements EmbedHandler<React.ReactChild> {
  public readonly name = 'item';

  render(embed: EmbedRecord): React.ReactChild | null {
    console.log(embed);
    if (!embed.data['data']) return badItem;
    try {
      const result = JSON.parse(embed.data['data']);
      if (!isItem(result)) return badItem;

      const item = store.getState().gameDefs?.itemsByNumericID?.[result.defID];
      if (!item) return badItem;

      return (
        <TooltipSource
          className={ChatItemLinkTooltip}
          positionType='mouse'
          tooltipID={`chat-item-${result.instanceID}`}
          content={() => <ItemTooltip items={[result]} />}
        >
          <span className={ChatItemLink}>
            {result.unitCount != 1 ? `${result.unitCount} ` : ''}
            {item.name}
          </span>
        </TooltipSource>
      );
    } catch {
      return badItem;
    }
  }
}
