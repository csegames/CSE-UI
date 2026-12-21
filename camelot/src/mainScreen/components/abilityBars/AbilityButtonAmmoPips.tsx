/*
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import * as React from 'react';
import { connect } from 'react-redux';
import { RootState } from '../../redux/store';
import { EntityResource } from '@csegames/library/dist/camelotunchained/game/GameClientModels/EntityState';
import { EntityResourceIDs } from '@csegames/library/dist/camelotunchained/game/types/EntityResourceIDs';
import { SiegeAmmoPips } from '../unitFrames/SiegeAmmoPips';

// CSS classes
const Root = 'HUD-AbilityButtonAmmoPips-Root';

interface InjectedProps {
  ammo: EntityResource | undefined;
  uiFactionID: string;
}

class AAbilityButtonAmmoPips extends React.Component<InjectedProps> {
  render(): JSX.Element | null {
    if (!this.props.ammo) {
      return null;
    }

    return (
      <div className={Root}>
        <SiegeAmmoPips ammo={this.props.ammo} factionID={this.props.uiFactionID} />
      </div>
    );
  }
}

function mapStateToProps(state: RootState): InjectedProps {
  const { controlledEntityID } = state.entities.self;
  return {
    ammo: controlledEntityID
      ? state.entities.entityResources[controlledEntityID]?.[EntityResourceIDs.SiegeAmmo]
      : undefined,
    uiFactionID: state.hud.uiFactionID
  };
}

export const AbilityButtonAmmoPips = connect(mapStateToProps)(AAbilityButtonAmmoPips);
