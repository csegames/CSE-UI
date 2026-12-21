/*
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import * as React from 'react';

// CSS classes
const Root = 'HUD-UnitFramePip-Root';
const Content = 'HUD-UnitFramePip-Content';
const Background = 'HUD-UnitFramePip-Background';
const Fill = 'HUD-UnitFramePip-Fill';

interface Props {
  isFull: boolean;
  fillImage: string;
  backgroundImage: string;
}

export class UnitFramePip extends React.Component<Props> {
  render(): JSX.Element {
    return (
      <div className={Root}>
        <div className={Content}>
          <img className={Background} src={this.props.backgroundImage} />
          <img className={`${Fill}${this.props.isFull ? ' full' : ''}`} src={this.props.fillImage} />
        </div>
      </div>
    );
  }
}
