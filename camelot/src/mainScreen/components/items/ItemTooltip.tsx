/*
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Item, ItemLocationType } from '@csegames/library/dist/camelotunchained/game/types/Items';
import { Dictionary } from '@reduxjs/toolkit';
import * as React from 'react';
import { connect } from 'react-redux';
import { GearSlotDef } from '../../dataSources/manifest/gearSlotManifest';
import { ItemDef, ItemType } from '../../dataSources/manifest/itemManifest';
import {
  getEquippedGearSlotSet,
  getItemDefFromProps,
  getItemResourceByID,
  getItemStatValue,
  getItemsUnitCount,
  hasUnmetTagRequirement,
  ProficiencyTagPrefix
} from '../../helpers/itemHelpers';
import { RootState } from '../../redux/store';
import { ItemStatID } from './itemData';
import { ItemTooltipResourceWidget } from './ItemTooltipResourceWidget';
import { TagState } from '@csegames/library/dist/camelotunchained/game/GameClientModels/EntityState';
import { getStringFromTagAffixIDs } from '../../helpers/tagHelpers';
import { StringTableEntryDef } from '../../dataSources/manifest/stringTableManifest';
import {
  getStringTableValue,
  getTokenizedStringTableValue,
  StringIDGeneralBar
} from '../../helpers/stringTableHelpers';
import { GameDefsState } from '../../redux/gameDefsSlice';

import { EntityResourceIDs } from '@csegames/library/dist/camelotunchained/game/types/EntityResourceIDs';
import { StatDef } from '../../dataSources/manifest/statManifest';
import { FactionDivider } from '../FactionDivider';

// CSS classes
const Root = 'HUD-ItemTooltip-Root';
const Header = 'HUD-ItemTooltip-Header';
const TypeSlotLabel = 'HUD-ItemTooltip-TypeSlotLabel';
const ArmorTypeLabel = 'HUD-ItemTooltip-ArmorTypeLabel';
const WeaponTypeLabel = 'HUD-ItemTooltip-WeaponTypeLabel';
const Disallowed = 'disallowed';
const QualityRow = 'HUD-ItemTooltip-QualityRow';
const QualityLabel = 'HUD-ItemTooltip-QualityLabel';
const QualityValue = 'HUD-ItemTooltip-QualityValue';
const Name = 'HUD-ItemTooltip-Name';
const FlavorText = 'HUD-ItemTooltip-FlavorText';
const CountLabel = 'HUD-ItemTooltip-CountLabel';
const StatRow = 'HUD-ItemTooltip-StatRow';
const StatName = 'HUD-ItemTooltip-StatName';
const StatValue = 'HUD-ItemTooltip-StatValue';
const Broken = 'broken';
const ItemSource = 'HUD-ItemTooltip-ItemSource';
const ItemAbility = 'HUD-ItemTooltip-ItemAbility';
const ResourceRow = 'HUD-ItemTooltip-ResourceRow';

// String IDs
const StringIDItemTooltipConsumable = 'ItemTooltipConsumable';
const StringIDItemTooltipConsumableDescription = 'ItemTooltipConsumableDescription';
const StringIDItemTooltipCraftingReagent = 'ItemTooltipCraftingReagent';
export const StringIDItemTooltipEquipped = 'ItemTooltipEquipped';
const StringIDReagentSelectionQuality = 'ReagentSelectionQuality';
const StringIDReagentSelectionQuantity = 'ReagentSelectionQuantity';

const TagForUsableItem = 'Item.Tooltip.Usable';
const TagForAdditionalStat = 'UI.Tooltip.Stats.Additional';
const TagForPercentStat = 'UI.DisplayType.Percent';
const TagForPercentOverOneStat = 'UI.DisplayType.PercentOverOne';

interface ReactProps {
  items?: Item[];
  itemDefID?: string;
}

interface InjectedProps {
  defs: GameDefsState;
  stringTable: Record<string, StringTableEntryDef>;
  selfTags: Dictionary<TagState>;
}

type Props = ReactProps & InjectedProps;

class AItemTooltip extends React.Component<Props> {
  render(): React.ReactNode {
    const item = this.props.items?.[0];
    const itemDef = getItemDefFromProps(this.props.defs, item, this.props.itemDefID);

    if (itemDef) {
      // Handles Bags: We can consider making this it's own itemtype or giving it a tag
      // but AFAICT the common and unique factor is always going to be having container
      // drawers and slots in as gear. To be revisted if this assumption changes.
      if (itemDef.containerDrawers?.length > 0 && itemDef.gearSlotSets?.length > 0) {
        return this.renderBagTooltip(itemDef);
      }

      if (itemDef.tags?.includes(TagForUsableItem)) {
        return this.renderConsumableTooltip(item, itemDef);
      }

      switch (itemDef.itemType) {
        case ItemType.Armor: {
          return this.renderArmorTooltip(item, itemDef);
        }
        case ItemType.CraftingMaterial: {
          return this.renderCraftingMaterialTooltip(item, itemDef);
        }
        case ItemType.Weapon: {
          return this.renderWeaponTooltip(item, itemDef);
        }
        default: {
          return this.renderDefaultTooltip(itemDef);
        }
      }
    } else {
      return this.renderDefaultTooltip(itemDef);
    }
  }

  // TODO: This is temp to test with since there was no design for this kind of tooltip.
  // Review what style expectations should be for equipable bags and move to string tables.
  private renderBagTooltip(itemDef: ItemDef): React.ReactNode {
    const capacity = itemDef.containerDrawers.reduce((sum, d) => sum + d.maxItemPositions, 0);

    return (
      <div className={Root}>
        <div className={Header}>
          <div className={TypeSlotLabel}>Bag Slot</div>
          <div className={Name}>
            <span>{itemDef.name}</span>
          </div>
        </div>
        <FactionDivider simple />
        <div className={StatRow}>
          <div className={StatValue}>{`${capacity}\xa0`}</div>
          <div className={StatName}>Inventory Slots</div>
        </div>
      </div>
    );
  }

  private renderArmorTooltip(item?: Item, itemDef?: ItemDef): React.ReactNode {
    const quality = item ? getItemStatValue(item, this.props.defs.stats[ItemStatID.Quality]) : 1;
    const physicalArmorRating = item
      ? getItemStatValue(item, this.props.defs.stats[ItemStatID.PhysicalArmorRating])
      : itemDef?.defStats?.PhysicalArmorRating ?? 0;
    const magicArmorRating = item
      ? getItemStatValue(item, this.props.defs.stats[ItemStatID.MagicArmorRating])
      : itemDef?.defStats?.MagicArmorRating ?? 0;
    const gearSlots = this.getDisplayGearSlotDefs(item, itemDef);
    const durability = getItemResourceByID(item, EntityResourceIDs.Durability);
    const repairPoints = getItemResourceByID(item, EntityResourceIDs.RepairPoints);
    const statValueClass = `${StatValue}${durability?.current === 0 ? ` ${Broken}` : ''}`;

    return (
      <div className={Root}>
        <div className={Header}>
          <div className={QualityRow}>
            <div className={QualityLabel}>
              {getStringTableValue(StringIDReagentSelectionQuality, this.props.stringTable)}
              {`:\xa0`}
            </div>
            <div className={QualityValue}>{quality}</div>
          </div>
          <div className={TypeSlotLabel}>{gearSlots.map((def) => def.name).join(', ')}</div>
          {/** TODO: Affix names row.  The design and backend for this isn't in place yet, but it will probably just be Tags. */}
          <div className={Name}>
            <span>{itemDef?.name}</span>
          </div>
        </div>
        <div
          className={`${ArmorTypeLabel}${this.lacksProficiency(ProficiencyTagPrefix, itemDef) ? ` ${Disallowed}` : ''}`}
        >
          {getStringTableValue(
            itemDef?.tags?.find((tag) => tag.startsWith('Equipment.')) ?? '',
            this.props.stringTable
          )}
        </div>
        <FactionDivider simple />
        <div className={StatRow}>
          <div className={statValueClass}>{`${physicalArmorRating}\xa0`}</div>
          <div className={StatName}>
            {getStringTableValue(this.props.defs.stats[ItemStatID.PhysicalArmorRating].name, this.props.stringTable)}
          </div>
        </div>
        <div className={StatRow}>
          <div className={statValueClass}>{`${magicArmorRating}\xa0`}</div>
          <div className={StatName}>
            {getStringTableValue(this.props.defs.stats[ItemStatID.MagicArmorRating].name, this.props.stringTable)}
          </div>
        </div>
        {this.getAdditionalStatDefs(item, itemDef).map((statDef) => {
          const formatted = this.getFormattedStatValue(item, statDef, itemDef);
          if (formatted === '0') return null;
          return (
            <div className={StatRow} key={statDef.id}>
              <div className={statValueClass}>{`${formatted}\xa0`}</div>
              <div className={StatName}>{getStringTableValue(statDef.name, this.props.stringTable)}</div>
            </div>
          );
        })}
        {/** TODO: Basic stats on items.  Item rework is in progress, so not properly available yet. */}
        <FactionDivider simple />
        {(itemDef?.description?.length ?? 0) > 0 && <div className={FlavorText}>{itemDef!.description}</div>}
        {/** TODO: Source / Tradeskill row.  The design and backend for this isn't in place yet, but it will probably just be Tags.  */}
        {(durability || repairPoints) && (
          <div className={ResourceRow}>
            {durability && <ItemTooltipResourceWidget item={item!} resourceID={EntityResourceIDs.Durability} />}
            {durability && repairPoints && (
              <span>{`\xa0\xa0${getStringTableValue(StringIDGeneralBar, this.props.stringTable)}\xa0\xa0`}</span>
            )}
            {repairPoints && <ItemTooltipResourceWidget item={item!} resourceID={EntityResourceIDs.RepairPoints} />}
          </div>
        )}
      </div>
    );
  }

  private renderCraftingMaterialTooltip(item: Item | undefined, itemDef: ItemDef): React.ReactNode {
    const quality = item ? getItemStatValue(item, this.props.defs.stats[ItemStatID.Quality]) : 1;

    return (
      <div className={Root}>
        <div className={Header}>
          <div className={QualityRow}>
            <div className={QualityLabel}>
              {getStringTableValue(StringIDReagentSelectionQuality, this.props.stringTable)}
              {`:\xa0`}
            </div>
            <div className={QualityValue}>{quality}</div>
          </div>
          <div className={TypeSlotLabel}>
            {getStringTableValue(StringIDItemTooltipCraftingReagent, this.props.stringTable)}
          </div>
          <div className={Name}>
            <span>{itemDef.name}</span>
          </div>
        </div>
        <FactionDivider simple />
        {itemDef.description?.length > 0 && <div className={FlavorText}>{itemDef.description}</div>}
        {/** TODO: Source / Tradeskill row... do we have access to that data yet? */}
        {item && (
          <div className={CountLabel}>{`${getItemsUnitCount(this.props.items)}\xa0${getStringTableValue(
            StringIDReagentSelectionQuantity,
            this.props.stringTable
          )}`}</div>
        )}
      </div>
    );
  }

  private renderConsumableTooltip(item: Item | undefined, itemDef: ItemDef): React.ReactNode {
    const quality = item ? getItemStatValue(item, this.props.defs.stats[ItemStatID.Quality]) : 1;
    const abilityDescription = this.props.defs.abilityDisplayDefsByStringID[itemDef.actions?.[0]?.id]?.description;
    const sourceTag = itemDef.tags?.find((tag) => tag.startsWith('Tradeskill.'));
    const sourceText = sourceTag ? getStringTableValue(sourceTag, this.props.stringTable) : undefined;
    const quantity = getItemsUnitCount(this.props.items);

    let additionalStatCount: number = 0;

    return (
      <div className={Root}>
        <div className={Header}>
          {item && (
            <div className={QualityRow}>
              <div className={QualityLabel}>
                {getStringTableValue(StringIDReagentSelectionQuality, this.props.stringTable)}
                {`:\xa0`}
              </div>
              <div className={QualityValue}>{quality}</div>
            </div>
          )}
          <div className={TypeSlotLabel}>
            {getStringTableValue(StringIDItemTooltipConsumable, this.props.stringTable)}
          </div>
          <div className={Name}>
            <span>{itemDef.name}</span>
          </div>
        </div>

        {abilityDescription && (
          <>
            <div className={ItemAbility}>
              {getTokenizedStringTableValue(StringIDItemTooltipConsumableDescription, this.props.stringTable, {
                DESCRIPTION: abilityDescription
              })}
            </div>
          </>
        )}

        <FactionDivider simple />
        {this.getAdditionalStatDefs(item, itemDef).map((statDef) => {
          const formatted = this.getFormattedStatValue(item, statDef, itemDef);
          if (formatted === '0') return null;
          additionalStatCount++;
          return (
            <div className={StatRow} key={statDef.id}>
              <div className={StatValue}>{`${formatted}\xa0`}</div>
              <div className={StatName}>{getStringTableValue(statDef.name, this.props.stringTable)}</div>
            </div>
          );
        })}
        {additionalStatCount > 0 && <FactionDivider simple />}

        {itemDef.description?.length > 0 && <div className={FlavorText}>{itemDef.description}</div>}
        {sourceText && <div className={ItemSource}>{sourceText}</div>}
        {item && quantity > 1 && (
          <div className={CountLabel}>{`${quantity}\xa0${getStringTableValue(
            StringIDReagentSelectionQuantity,
            this.props.stringTable
          )}`}</div>
        )}
      </div>
    );
  }

  private renderWeaponTooltip(item?: Item, itemDef?: ItemDef): React.ReactNode {
    const quality = item ? getItemStatValue(item, this.props.defs.stats[ItemStatID.Quality]) : 1;
    const damageRating = item
      ? getItemStatValue(item, this.props.defs.stats[ItemStatID.DamageRating])
      : itemDef?.defStats?.WeaponDamage ?? 0;
    const gearSlots = this.getDisplayGearSlotDefs(item, itemDef);
    const durability = getItemResourceByID(item, EntityResourceIDs.Durability);
    const repairPoints = getItemResourceByID(item, EntityResourceIDs.RepairPoints);
    const statValueClass = `${StatValue}${durability?.current === 0 ? ` ${Broken}` : ''}`;

    return (
      <div className={Root}>
        <div className={Header}>
          <div className={QualityRow}>
            <div className={QualityLabel}>
              {`${getStringTableValue(StringIDReagentSelectionQuality, this.props.stringTable)}:\xa0`}
            </div>
            <div className={QualityValue}>{quality}</div>
          </div>
          <div className={TypeSlotLabel}>{gearSlots.map((def) => def.name).join(', ')}</div>
          {/** TODO: Affix names row.  The design and backend for this isn't in place yet, but it will probably just be Tags. */}
          <div className={Name}>
            <span>{itemDef?.name ?? ''}</span>
          </div>
        </div>
        <div className={StatRow}>
          <span
            className={`${WeaponTypeLabel}${
              this.lacksProficiency(ProficiencyTagPrefix, itemDef) ? ` ${Disallowed}` : ''
            }`}
          >
            {getStringTableValue(
              itemDef?.tags?.find((tag) => tag.startsWith('Equipment.')) ?? '',
              this.props.stringTable
            )}
          </span>
          <span className={WeaponTypeLabel}>{'\xa0|\xa0'}</span>
          <span className={WeaponTypeLabel}>
            {this.props.defs.damageTypesByStringID[itemDef?.weaponConfig?.damageTypeDefID ?? '']?.name ?? ''}
          </span>
        </div>
        <FactionDivider simple />
        {damageRating > 0 && (
          <div className={StatRow}>
            <div className={statValueClass}>{`${damageRating}\xa0`}</div>
            <div className={StatName}>
              {getStringTableValue(this.props.defs.stats[ItemStatID.DamageRating].name, this.props.stringTable)}
            </div>
          </div>
        )}
        {this.getAdditionalStatDefs(item, itemDef).map((statDef) => {
          const formatted = this.getFormattedStatValue(item, statDef, itemDef);
          if (formatted === '0') return null;
          return (
            <div className={StatRow} key={statDef.id}>
              <div className={statValueClass}>{`${formatted}\xa0`}</div>
              <div className={StatName}>{getStringTableValue(statDef.name, this.props.stringTable)}</div>
            </div>
          );
        })}
        {/** TODO: Basic stats on items.  Item rework is in progress, so not properly available yet. */}
        <FactionDivider simple />
        {(itemDef?.description?.length ?? 0) > 0 && <div className={FlavorText}>{itemDef!.description}</div>}
        {/** TODO: Source / Tradeskill row.  The design and backend for this isn't in place yet, but it will probably just be Tags.  */}
        {(durability || repairPoints) && (
          <div className={ResourceRow}>
            {durability && <ItemTooltipResourceWidget item={item!} resourceID={EntityResourceIDs.Durability} />}
            {durability && repairPoints && (
              <span>{`\xa0\xa0${getStringTableValue(StringIDGeneralBar, this.props.stringTable)}\xa0\xa0`}</span>
            )}
            {repairPoints && <ItemTooltipResourceWidget item={item!} resourceID={EntityResourceIDs.RepairPoints} />}
          </div>
        )}
      </div>
    );
  }

  private getAdditionalStatDefs(item?: Item, itemDef?: ItemDef): StatDef[] {
    if (item?.stats) {
      return item.stats
        .map((itemStat) => this.props.defs.statsByNumericID[itemStat.id])
        .filter((statDef): statDef is StatDef => statDef?.tags?.includes(TagForAdditionalStat) ?? false);
    }
    if (itemDef?.defStats) {
      return Object.entries(itemDef.defStats)
        .filter(([, value]) => !!value)
        .map(([statID]) => this.props.defs.stats[statID as ItemStatID])
        .filter((statDef): statDef is StatDef => statDef?.tags?.includes(TagForAdditionalStat) ?? false);
    }
    return [];
  }

  private getFormattedStatValue(item: Item | undefined, statDef: StatDef, itemDef?: ItemDef): string {
    const isPercent = statDef.tags?.includes(TagForPercentStat);
    const isPercentOverOne = statDef.tags?.includes(TagForPercentOverOneStat);
    const raw = item ? getItemStatValue(item, statDef) : itemDef?.defStats?.[statDef.id as ItemStatID] ?? 0;
    const adjusted = isPercentOverOne ? (raw - 1) * 100 : isPercent ? raw * 100 : raw;
    const numeric = Number(adjusted.toFixed(2)).toString();
    return (isPercent || isPercentOverOne) && numeric !== '0' ? `${numeric}%` : numeric;
  }

  private lacksProficiency(tagPrefix: string, itemDef?: ItemDef): boolean {
    return hasUnmetTagRequirement(itemDef, tagPrefix, this.getSelfTagStrings(), this.props.defs);
  }

  private getSelfTagStrings(): string[] {
    return Object.values(this.props.selfTags).map((tag) =>
      getStringFromTagAffixIDs(Object.values(tag?.affixes ?? {}), this.props.defs.tagAffixByNumericID)
    );
  }

  private getGearSlotDefs(itemDef?: ItemDef): GearSlotDef[] {
    let defs: GearSlotDef[] = [];
    itemDef?.gearSlotSets.forEach((gearSlotSet) => {
      gearSlotSet.forEach((gearSlotID) => {
        const gearSlotDef = this.props.defs.gearSlots[gearSlotID];
        if (gearSlotDef) {
          defs.push(gearSlotDef);
        }
      });
    });
    return defs;
  }

  // For an equipped item, shows only its actual slot (e.g. Earring2), not every slot the item type could occupy.
  private getDisplayGearSlotDefs(item: Item | undefined, itemDef?: ItemDef): GearSlotDef[] {
    if (item && item.location.type === ItemLocationType.Equipped) {
      return (getEquippedGearSlotSet(item, itemDef) ?? [])
        .map((gearSlotID) => this.props.defs.gearSlots[gearSlotID])
        .filter((def): def is GearSlotDef => !!def);
    }
    return this.getGearSlotDefs(itemDef);
  }

  // Fallback for any item without a dedicated tooltip
  private renderDefaultTooltip(itemDef?: ItemDef): React.ReactNode {
    const name = itemDef?.name || itemDef?.id || this.props.itemDefID || String(this.props.items?.[0]?.defID ?? '');
    const description = itemDef?.description;
    const count = getItemsUnitCount(this.props.items);

    return (
      <div className={Root}>
        <div className={Header}>
          <div className={Name}>
            <span>{name}</span>
          </div>
        </div>
        <FactionDivider simple />
        {description && <div className={FlavorText}>{description}</div>}
        {count > 1 && (
          <div className={CountLabel}>{`${count}\xa0${getStringTableValue(
            StringIDReagentSelectionQuantity,
            this.props.stringTable
          )}`}</div>
        )}
      </div>
    );
  }
}

const mapStateToProps = (state: RootState, ownProps: ReactProps): Props => {
  return {
    ...ownProps,
    defs: state.gameDefs,
    stringTable: state.stringTable.stringTable,
    selfTags: state.entities.self.tags
  };
};

export const ItemTooltip = connect(mapStateToProps)(AItemTooltip);
