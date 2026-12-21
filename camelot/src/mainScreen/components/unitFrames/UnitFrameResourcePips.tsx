/*
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import * as React from 'react';
import { EntityResource } from '@csegames/library/dist/camelotunchained/game/GameClientModels/EntityState';
import { UnitFramePip } from './UnitFramePip';

interface Props {
  resource: EntityResource;
  fillImage: string;
  backgroundImage: string;
}

// Renders bare pips; the parent lays out the row.
export class UnitFrameResourcePips extends React.Component<Props> {
  render(): JSX.Element {
    const { resource } = this.props;
    return (
      <>
        {Array.from({ length: resource.max }, (_, i) => (
          <UnitFramePip
            key={i}
            isFull={resource.current >= i + 1}
            fillImage={this.props.fillImage}
            backgroundImage={this.props.backgroundImage}
          />
        ))}
      </>
    );
  }
}
