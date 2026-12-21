/*
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import * as React from 'react';
import { EntityResource } from '@csegames/library/dist/camelotunchained/game/GameClientModels/EntityState';
import AmmoPipFullURL from '../../../images/unit-frames/unit-frame-siege-ammo-pip-full.png';
import { getFactionData } from '../../gameData/factionData';
import { UnitFrameResourcePips } from './UnitFrameResourcePips';

interface Props {
  ammo: EntityResource;
  factionID: string;
}

export class SiegeAmmoPips extends React.Component<Props> {
  render(): JSX.Element {
    return (
      <UnitFrameResourcePips
        resource={this.props.ammo}
        fillImage={AmmoPipFullURL}
        backgroundImage={getFactionData(this.props.factionID).unitFrameResourcePipBackground}
      />
    );
  }
}
