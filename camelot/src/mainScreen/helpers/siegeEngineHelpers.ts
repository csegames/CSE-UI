/*
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { TagState } from '@csegames/library/dist/camelotunchained/game/GameClientModels/EntityState';
import { getTagFromString, tagsMatch } from './tagHelpers';

import IconMortarURL from '../../images/resource-unit-frames/Siege-unit-frame-icon-mortar.png';
import IconRamURL from '../../images/resource-unit-frames/Siege-unit-frame-icon-ram.png';
import IconScorpionURL from '../../images/resource-unit-frames/Siege-unit-frame-icon-scorpion.png';
import IconTrebuchetURL from '../../images/resource-unit-frames/Siege-unit-frame-icon-trebuchet.png';

const SiegeEngineIcons: { tag: string; iconURL: string }[] = [
  { tag: 'Asset.Item.SiegeEngine.Mortar', iconURL: IconMortarURL },
  { tag: 'Asset.Item.SiegeEngine.Ram', iconURL: IconRamURL },
  { tag: 'Asset.Item.SiegeEngine.Scorpion', iconURL: IconScorpionURL },
  { tag: 'Asset.Item.SiegeEngine.Trebuchet', iconURL: IconTrebuchetURL }
];

export const allSiegeEngineIconImages = SiegeEngineIcons.map(({ iconURL }) => iconURL);

export function getSiegeEngineIconURL(
  tags: Record<number, TagState>,
  tagAffixIDByStringID: Record<string, number>
): string {
  const engineIcon = SiegeEngineIcons.find(({ tag }) => tagsMatch(tags, [getTagFromString(tag, tagAffixIDByStringID)]));
  return engineIcon?.iconURL ?? IconTrebuchetURL;
}
