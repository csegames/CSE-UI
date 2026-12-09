/*
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { isArrayOf, isJsonRecord, isNumber, isOptional, isString } from '../../../_baseGame/jsonUtils';
import { EntityResource, isEntityResource } from '../GameClientModels/EntityState';

export enum ItemActionUIReaction {
  None = 'None',
  CloseInventory = 'CloseInventory',
  PlacementMode = 'PlacementMode',
  OpenMiniMap = 'OpenMiniMap',
  OpenCraftingUI = 'OpenCraftingUI'
}

export interface ItemStat {
  id: number;
  value: number;
}

export function isItemStat(value: unknown): value is ItemStat {
  return isJsonRecord(value) && isNumber(value['id']) && isNumber(value['value']);
}

// Keep in synce with ItemLocationType.cs
export enum ItemLocationType {
  /** For internal UI use only.  Not accepted by the backend. */
  _Trade = -1,
  Invalid = 0,
  Equipped = 1,
  InContainer = 2,
  Inventory = 3,
  NonPersisted = 4,
  OnGround = 5,
  SecureTrade = 6,
  CraftingStation = 7,
  AccountBank = 8,
  CharacterWallet = 9
}

export interface ItemLocation {
  type: ItemLocationType;
  position: number;
  drawerIndex: number;
  parentItemID?: string;
}

export function isItemLocation(value: unknown): value is ItemLocation {
  return (
    isJsonRecord(value) &&
    isNumber(value['type']) &&
    isNumber(value['position']) &&
    isNumber(value['drawerIndex']) &&
    isOptional(value['parentItemID'], isString)
  );
}

export interface ItemAction {
  id: string;
  uiReaction: ItemActionUIReaction;
  showWhenDisabled: boolean;
  name: string;
  enabled: boolean;
}

export interface Item {
  defID: number;
  instanceID: string;
  location: ItemLocation;
  containerColor: number;
  resources: EntityResource[];
  stats: ItemStat[];
  stackHash: string;
  modSets: number[];
  ingredientEffects: number[];
  unitCount: number;
}

export function isItem(value: unknown): value is Item {
  return (
    isJsonRecord(value) &&
    isNumber(value['defID']) &&
    isString(value['instanceID']) &&
    isItemLocation(value['location']) &&
    isNumber(value['containerColor']) &&
    isArrayOf(value['resources'], isEntityResource) &&
    isArrayOf(value['stats'], isItemStat) &&
    isString(value['stackHash']) &&
    isArrayOf(value['modSets'], isNumber) &&
    isArrayOf(value['ingredientEffects'], isNumber) &&
    isNumber(value['unitCount'])
  );
}

export interface CraftingStationData {
  entityID: string;
  numericItemDefID: number;
  itemInstanceID: string;
}
