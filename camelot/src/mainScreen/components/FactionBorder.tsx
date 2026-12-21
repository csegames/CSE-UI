/*
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Dispatch } from '@reduxjs/toolkit';
import * as React from 'react';
import { connect } from 'react-redux';
import { RootState } from '../redux/store';
import { getFactionData, FactionData } from '../gameData/factionData';
import { FactionTitle } from './FactionTitle';
import { ResizingHandles } from './ResizingHandles';
import { SoundEvents } from '@csegames/library/dist/camelotunchained/game/types/SoundEvents';
import { clientAPI } from '@csegames/library/dist/camelotunchained/MainScreenClientAPI';

const Root = 'HUD-FactionBorder-Root';
const StandardBackground = 'HUD-FactionBorder-StandardBackground';
const Border = 'HUD-FactionBorder-Border';
const Corner = 'HUD-FactionBorder-Corner';
const DecorativeBorderRoot = 'HUD-FactionBorder-DecorativeBorderRoot';
const DecorativeCorner = 'HUD-FactionBorder-DecorativeCorner';
const EdgeContainer = 'HUD-FactionBorder-EdgeContainer';
const VerticalBorder = 'HUD-FactionBorder-VerticalBorder';
const HorizontalBorder = 'HUD-FactionBorder-HorizontalBorder';
const SlotButtonArea = 'HUD-FactionBorder-SlotButtonArea';
const SlotButton = 'HUD-FactionBorder-SlotButton';
const SlotButtonImage = 'HUD-FactionBorder-SlotButtonImage';
const SlotButtonFrame = 'HUD-FactionBorder-SlotButtonFrame';
const FancyHeaderContainer = 'HUD-FactionBorder-FancyHeaderContainer';
const FancyHeaderBookend = 'HUD-FactionBorder-FancyHeaderBookend';
const FancyHeaderLabel = 'HUD-FactionBorder-FancyHeaderLabel';

export enum BorderType {
  None = 'none',
  Primary = 'primary',
  Secondary = 'secondary',
  Decorative = 'decorative',
  Fancy = 'fancy',
  FancyHeader = 'fancyheader',
  Selected = 'selectableselected'
}

export enum BorderBackground {
  None = 0,
  Bag,
  Black,
  Darken,
  Leather,
  PatternLarge,
  PatternSmall,
  ProgressBar
}

enum BorderCategory {
  None,
  Simple,
  Decorative,
  Fancy
}

enum BorderHeader {
  Normal,
  Fancy
}

interface BorderDef {
  category: BorderCategory;
  header: BorderHeader;
}

interface NoneBorderDef extends BorderDef {
  category: BorderCategory.None;
}

type FactionImageKey = {
  [K in keyof FactionData]: FactionData[K] extends string ? K : never;
}[keyof FactionData];

/** Where the close button sits on the top-right corner art, measured in that art's pixels. */
interface CloseButtonDef {
  cornerArtSizePx: number;
  leftPx: number;
  topPx: number;
  sizePx: number;
}

export enum SlotButtonType {
  Maximize,
  Windowed
}

interface SlotButtonDef {
  type: SlotButtonType;
  onClick: () => void;
}

const SlotButtonImageKeys: Record<SlotButtonType, FactionImageKey> = {
  [SlotButtonType.Maximize]: 'windowMaximizeSlotImage',
  [SlotButtonType.Windowed]: 'windowWindowedSlotImage'
};

/** Space between buttons lined up left of the close button, as a fraction of the button size. */
const SlotButtonGapRatio = 0.35;

/** The frame behind each extra button is 100px art; the button fills its middle 80px. */
const SlotFrameArtSizePx = 100;
const SlotFrameHoleSizePx = 80;

interface BasicBorderDef extends BorderDef {
  defaultCornerSize: string;
  defaultEdgeSize: string;
  tlCornerKey: string;
  trCornerKey: string;
  /** Top-right corner with an empty slot, shown when the border has a close button. */
  trCornerKeyEmpty?: string;
  /** Close button placed in the slot of `trCornerKeyEmpty`. Borders without one can't show a close button. */
  closeButton?: CloseButtonDef;
  blCornerKey: string;
  brCornerKey: string;
  boxShadowColorKey?: string;
}

interface SimpleBorderDef extends BasicBorderDef {
  category: BorderCategory.Simple;
}

interface DecorativeBorderDef extends BasicBorderDef {
  category: BorderCategory.Decorative;
  trCornerKeyEmpty: string;
  closeButton: CloseButtonDef;
  tEdgeKey: string;
  rEdgeKey: string;
  bEdgeKey: string;
  lEdgeKey: string;
}

interface FancyBorderDef extends BasicBorderDef {
  category: BorderCategory.Fancy;
  tEdgeKey: string;
  rEdgeKey: string;
  bEdgeKey: string;
  lEdgeKey: string;
}

type AnyBorderDef = NoneBorderDef | SimpleBorderDef | DecorativeBorderDef | FancyBorderDef;

const PrimaryCloseButton: CloseButtonDef = {
  cornerArtSizePx: 256,
  leftPx: 17,
  topPx: 140,
  sizePx: 100
};

const AllBorders: Record<BorderType, AnyBorderDef> = {
  [BorderType.None]: {
    category: BorderCategory.None,
    header: BorderHeader.Normal
  },
  [BorderType.Primary]: {
    category: BorderCategory.Simple,
    header: BorderHeader.Normal,
    defaultCornerSize: '4vmin',
    defaultEdgeSize: '0.2vmin',
    tlCornerKey: 'cornerPrimaryTopLeftImage',
    trCornerKey: 'cornerPrimaryTopRightImage',
    trCornerKeyEmpty: 'cornerPrimaryTopRightEmptyImage',
    closeButton: PrimaryCloseButton,
    blCornerKey: 'cornerPrimaryBottomLeftImage',
    brCornerKey: 'cornerPrimaryBottomRightImage'
  },
  [BorderType.Secondary]: {
    category: BorderCategory.Simple,
    header: BorderHeader.Normal,
    defaultCornerSize: '2vmin',
    defaultEdgeSize: '0.2vmin',
    tlCornerKey: 'cornerSecondaryTopLeftImage',
    trCornerKey: 'cornerSecondaryTopRightImage',
    blCornerKey: 'cornerSecondaryBottomLeftImage',
    brCornerKey: 'cornerSecondaryBottomRightImage'
  },
  [BorderType.Decorative]: {
    category: BorderCategory.Decorative,
    header: BorderHeader.Normal,
    defaultCornerSize: '5vmin',
    defaultEdgeSize: '5vmin',
    tlCornerKey: 'cornerDecorativeTopLeftImage',
    trCornerKey: 'cornerDecorativeTopRightImage',
    trCornerKeyEmpty: 'cornerDecorativeTopRightEmptyImage',
    closeButton: {
      cornerArtSizePx: 256,
      leftPx: 31,
      topPx: 124,
      sizePx: 100
    },
    blCornerKey: 'cornerDecorativeBottomLeftImage',
    brCornerKey: 'cornerDecorativeBottomRightImage',
    tEdgeKey: 'edgeDecorativeTopImage',
    rEdgeKey: 'edgeDecorativeRightImage',
    bEdgeKey: 'edgeDecorativeBottomImage',
    lEdgeKey: 'edgeDecorativeLeftImage'
  },
  [BorderType.Fancy]: {
    category: BorderCategory.Fancy,
    header: BorderHeader.Normal,
    defaultCornerSize: '20vmin',
    defaultEdgeSize: '5vmin',
    tlCornerKey: 'cornerFancyTopLeftImage',
    trCornerKey: 'cornerFancyTopRightImage',
    blCornerKey: 'cornerFancyBottomLeftImage',
    brCornerKey: 'cornerFancyBottomRightImage',
    tEdgeKey: 'edgeDecorativeTopImage',
    rEdgeKey: 'edgeDecorativeRightImage',
    bEdgeKey: 'edgeDecorativeBottomImage',
    lEdgeKey: 'edgeDecorativeLeftImage'
  },
  [BorderType.FancyHeader]: {
    category: BorderCategory.Fancy,
    header: BorderHeader.Fancy,
    defaultCornerSize: '20vmin',
    defaultEdgeSize: '5vmin',
    tlCornerKey: 'cornerFancyTopLeftHeaderImage',
    trCornerKey: 'cornerFancyTopRightHeaderImage',
    trCornerKeyEmpty: 'cornerFancyTopRightHeaderEmptyImage',
    closeButton: {
      cornerArtSizePx: 1024,
      leftPx: 554,
      topPx: 369,
      sizePx: 100
    },
    blCornerKey: 'cornerFancyBottomLeftImage',
    brCornerKey: 'cornerFancyBottomRightImage',
    tEdgeKey: 'edgeFancyTopImage',
    rEdgeKey: 'edgeDecorativeRightImage',
    bEdgeKey: 'edgeDecorativeBottomImage',
    lEdgeKey: 'edgeDecorativeLeftImage'
  },
  [BorderType.Selected]: {
    category: BorderCategory.Simple,
    header: BorderHeader.Normal,
    defaultCornerSize: '4vmin',
    defaultEdgeSize: '0.2vmin',
    tlCornerKey: 'cornerPrimaryTopLeftImage',
    trCornerKey: 'cornerPrimaryTopRightImage',
    trCornerKeyEmpty: 'cornerPrimaryTopRightEmptyImage',
    closeButton: PrimaryCloseButton,
    blCornerKey: 'cornerPrimaryBottomLeftImage',
    brCornerKey: 'cornerPrimaryBottomRightImage',
    boxShadowColorKey: 'selectionGlowColor'
  }
};

interface ReactProps extends React.HTMLAttributes<HTMLDivElement> {
  type: BorderType;
  factionIDOverride?: string;
  cornerSize?: string;
  borderSize?: string;
  includeTop?: boolean;
  includeLeft?: boolean;
  includeRight?: boolean;
  includeBottom?: boolean;
  background?: BorderBackground | string;
  titleText?: string;
  /** Adds a close button to the top-right corner. Secondary and Fancy borders have no slot art, so they show none. */
  onClose?: () => void;
  /** Buttons lined up to the left of the close button, in left-to-right order. */
  slotButtons?: SlotButtonDef[];
  /** If set, <ResizingHandles> will be rendered. */
  resizing?: {
    /** Fires every time the mouse moves while dragging a handle. */
    onSizeChanged: (deltaTop: number, deltaRight: number, deltaBottom: number, deltaLeft: number) => void;
    /** Fires when the mouse button is released to end a resize action. */
    onSizeFinalized: (deltaTop: number, deltaRight: number, deltaBottom: number, deltaLeft: number) => void;
  };
}

interface InjectedProps {
  uiFactionID: string;
  dispatch?: Dispatch;
}

type Props = ReactProps & InjectedProps;

class AFactionBorder extends React.Component<Props> {
  render(): JSX.Element {
    let {
      className,
      children,
      uiFactionID,
      factionIDOverride,
      type,
      includeTop,
      includeLeft,
      includeRight,
      includeBottom,
      background,
      onClose,
      slotButtons,
      titleText,
      resizing,
      ...otherProps
    } = this.props;

    background = background ?? BorderBackground.None;

    const classNames = [Root];
    if (className) {
      classNames.push(className);
    }
    return (
      <div className={classNames.join(' ')} {...otherProps}>
        {background !== BorderBackground.None && (
          <div className={StandardBackground} style={this.getBackgroundStyle()} />
        )}
        {this.props.children}
        {/* Under the border, so the border's buttons win clicks where they overlap a handle. */}
        {this.renderResizingHandles()}
        {this.renderBorder()}
        {titleText && this.renderHeader()}
      </div>
    );
  }

  private getSlotCloseButton(): CloseButtonDef | undefined {
    const def = AllBorders[this.props.type];
    if (!this.props.onClose || def.category === BorderCategory.None) {
      return undefined;
    }
    return def.closeButton;
  }

  private getTopRightCornerKey(def: BasicBorderDef): string {
    return this.getSlotCloseButton() ? def.trCornerKeyEmpty ?? def.trCornerKey : def.trCornerKey;
  }

  private getBackgroundStyle(): React.CSSProperties {
    let style: React.CSSProperties = {
      backgroundImage: `url(${
        typeof this.props.background === 'string' ? this.props.background : this.getBackgroundURL(this.props.background)
      })`
    };

    switch (this.props.background) {
      case BorderBackground.Black: {
        style.backgroundImage = undefined;
        style.backgroundColor = 'black';
        break;
      }
      case BorderBackground.Darken: {
        style.backgroundImage = undefined;
        style.backgroundColor = '#00000099';
        break;
      }
      case BorderBackground.ProgressBar: {
        style.backgroundRepeat = 'repeat-x';
        style.backgroundSize = 'contain';
        break;
      }
      default: {
        break;
      }
    }

    return style;
  }

  private renderHeader(): React.ReactNode {
    const factionData = getFactionData(this.props.uiFactionID);
    const def = AllBorders[this.props.type];

    switch (def.header) {
      case BorderHeader.Normal:
        return <FactionTitle>{this.props.titleText}</FactionTitle>;
      case BorderHeader.Fancy:
        const basicDef = def as BasicBorderDef;
        const cornerSize = this.props.cornerSize ?? basicDef.defaultCornerSize;
        const bookendHeight = `calc(${cornerSize} * 0.11)`;
        const titleFontSize = `calc(${cornerSize} * 0.05)`;
        return (
          <div className={FancyHeaderContainer} style={{ top: `calc(${cornerSize} * -0.13)` }}>
            <img
              className={`${FancyHeaderBookend} left`}
              style={{ height: bookendHeight }}
              src={factionData.headerFancyBookendImage}
            />
            <div className={FancyHeaderLabel} style={{ fontSize: titleFontSize }}>
              {this.props.titleText}
            </div>
            <img
              className={FancyHeaderBookend}
              style={{ height: bookendHeight }}
              src={factionData.headerFancyBookendImage}
            />
          </div>
        );
    }
  }

  private getBackgroundURL(background?: BorderBackground): string {
    const factionData = getFactionData(this.props.uiFactionID);
    switch (background) {
      case BorderBackground.None:
      case BorderBackground.Black:
      case BorderBackground.Darken:
        return '';
      case BorderBackground.Bag:
        return factionData.bagBackgroundImage;
      case BorderBackground.Leather:
        return factionData.backgroundLeatherImage;
      case BorderBackground.PatternLarge:
        return factionData.windowBackgroundImage;
      case BorderBackground.PatternSmall:
        return factionData.squareBackgroundImage;
      case BorderBackground.ProgressBar:
        return factionData.backgroundProgressBarImage;
    }
    return '';
  }

  private renderBorder(): React.ReactNode {
    const def = AllBorders[this.props.type];

    switch (def.category) {
      case BorderCategory.None: {
        return null;
      }
      case BorderCategory.Simple: {
        return this.renderSimpleBorder();
      }
      case BorderCategory.Decorative: {
        return this.renderDecorativeBorder();
      }
      case BorderCategory.Fancy: {
        return this.renderFancyBorder();
      }
    }
  }

  private renderSimpleBorder(): React.ReactNode {
    const def = AllBorders[this.props.type] as SimpleBorderDef;
    const factionData = getFactionData(this.props.uiFactionID);

    let { includeTop, includeBottom, includeLeft, includeRight } = this.props;
    includeTop = includeTop ?? true;
    includeLeft = includeLeft ?? true;
    includeRight = includeRight ?? true;
    includeBottom = includeBottom ?? true;
    const borderSize = this.props.borderSize ?? def.defaultEdgeSize;
    const cornerSize = this.props.cornerSize ?? def.defaultCornerSize;

    const closeButton = this.getSlotCloseButton();
    const trCornerKey = this.getTopRightCornerKey(def);
    const trCornerStyle: React.CSSProperties = {
      width: cornerSize,
      height: cornerSize,
      right: `calc(${cornerSize} / -2)`,
      top: `calc(${cornerSize} / -2)`
    };

    return (
      <>
        <div
          className={Border}
          style={{
            borderColor: factionData.borderColor,
            borderTopWidth: includeTop ? borderSize : '0px',
            borderBottomWidth: includeBottom ? borderSize : '0px',
            borderLeftWidth: includeLeft ? borderSize : '0px',
            borderRightWidth: includeRight ? borderSize : '0px',
            ...this.getBoxShadowStyle()
          }}
        />
        {includeTop && includeLeft && (
          <img
            style={{
              width: cornerSize,
              height: cornerSize,
              left: `calc(${cornerSize} / -2)`,
              top: `calc(${cornerSize} / -2)`
            }}
            className={Corner}
            src={factionData[def.tlCornerKey as keyof FactionData] as string}
          />
        )}
        {includeTop && includeRight && (
          <>
            <img
              style={trCornerStyle}
              className={Corner}
              src={factionData[trCornerKey as keyof FactionData] as string}
            />
            {closeButton && this.renderSlotButtons(closeButton, trCornerStyle)}
          </>
        )}
        {includeBottom && includeLeft && (
          <img
            style={{
              width: cornerSize,
              height: cornerSize,
              left: `calc(${cornerSize} / -2)`,
              bottom: `calc(${cornerSize} / -2)`
            }}
            className={Corner}
            src={factionData[def.blCornerKey as keyof FactionData] as string}
          />
        )}
        {includeBottom && includeRight && (
          <img
            style={{
              width: cornerSize,
              height: cornerSize,
              right: `calc(${cornerSize} / -2)`,
              bottom: `calc(${cornerSize} / -2)`
            }}
            className={Corner}
            src={factionData[def.brCornerKey as keyof FactionData] as string}
          />
        )}
      </>
    );
  }

  private renderDecorativeBorder(): React.ReactNode {
    const def = AllBorders[this.props.type] as DecorativeBorderDef;
    const factionData = getFactionData(this.props.uiFactionID);

    let { includeTop, includeBottom, includeLeft, includeRight } = this.props;
    includeTop = includeTop ?? true;
    includeLeft = includeLeft ?? true;
    includeRight = includeRight ?? true;
    includeBottom = includeBottom ?? true;
    const borderSize = this.props.borderSize ?? def.defaultEdgeSize;
    const cornerSize = this.props.cornerSize ?? def.defaultCornerSize;

    const overhangRatio = 0.56;
    const edgeInset = `calc(${cornerSize} * -${overhangRatio})`;

    const cornerStyle: React.CSSProperties = {
      width: cornerSize,
      height: cornerSize
    };

    const cornerAdjustment = ` - ${cornerSize} + 3px`;
    const edgeAdjustment = ` + ${edgeInset}`;
    const verticalCornerAdjustment =
      (includeTop ? cornerAdjustment : edgeAdjustment) + (includeBottom ? cornerAdjustment : edgeAdjustment);
    const verticalEdgeContainerStyle: React.CSSProperties = {
      top: includeTop ? `calc(${cornerSize} - 3px)` : `calc(${cornerSize} * ${overhangRatio})`,
      width: borderSize,
      height: `calc(100%${verticalCornerAdjustment})`
    };

    const horizontalCornerAdjustment =
      (includeLeft ? cornerAdjustment : edgeAdjustment) + (includeRight ? cornerAdjustment : edgeAdjustment);
    const horizontalEdgeContainerStyle: React.CSSProperties = {
      left: includeLeft ? `calc(${cornerSize} - 3px)` : `calc(${cornerSize} * ${overhangRatio})`,
      height: borderSize,
      width: `calc(100%${horizontalCornerAdjustment})`
    };

    const closeButton = this.getSlotCloseButton();
    const trCornerKey = this.getTopRightCornerKey(def);
    const trCornerStyle: React.CSSProperties = { ...cornerStyle, top: '0', right: '0' };

    return (
      <div
        className={DecorativeBorderRoot}
        style={{ top: edgeInset, left: edgeInset, right: edgeInset, bottom: edgeInset }}
      >
        {includeLeft && (
          <>
            {includeTop && (
              <img
                className={DecorativeCorner}
                style={{ ...cornerStyle, top: '0', left: '0' }}
                src={factionData[def.tlCornerKey as keyof FactionData] as string}
              />
            )}
            <div className={EdgeContainer} style={{ ...verticalEdgeContainerStyle, left: '0' }}>
              <div
                className={VerticalBorder}
                style={{
                  backgroundImage: `url(${factionData[def.lEdgeKey as keyof FactionData] as string})`,
                  minHeight: borderSize
                }}
              />
            </div>
            {includeBottom && (
              <img
                className={DecorativeCorner}
                style={{ ...cornerStyle, bottom: '0', left: '0' }}
                src={factionData[def.blCornerKey as keyof FactionData] as string}
              />
            )}
          </>
        )}

        {includeTop && (
          <div className={EdgeContainer} style={{ ...horizontalEdgeContainerStyle, top: '0' }}>
            <div
              className={HorizontalBorder}
              style={{
                backgroundImage: `url(${factionData[def.tEdgeKey as keyof FactionData] as string})`,
                minWidth: borderSize
              }}
            />
          </div>
        )}
        {includeBottom && (
          <div className={EdgeContainer} style={{ ...horizontalEdgeContainerStyle, bottom: '0' }}>
            <div
              className={HorizontalBorder}
              style={{
                backgroundImage: `url(${factionData[def.bEdgeKey as keyof FactionData] as string})`,
                minWidth: borderSize
              }}
            />
          </div>
        )}

        {includeRight && (
          <>
            {includeTop && (
              <>
                <img
                  className={DecorativeCorner}
                  style={trCornerStyle}
                  src={factionData[trCornerKey as keyof FactionData] as string}
                />
                {closeButton && this.renderSlotButtons(closeButton, trCornerStyle)}
              </>
            )}
            <div className={EdgeContainer} style={{ ...verticalEdgeContainerStyle, right: '0' }}>
              <div
                className={VerticalBorder}
                style={{
                  backgroundImage: `url(${factionData[def.rEdgeKey as keyof FactionData] as string})`,
                  minHeight: borderSize
                }}
              />
            </div>
            {includeBottom && (
              <img
                className={DecorativeCorner}
                style={{ ...cornerStyle, bottom: '0', right: '0' }}
                src={factionData[def.brCornerKey as keyof FactionData] as string}
              />
            )}
          </>
        )}
      </div>
    );
  }

  private renderFancyBorder(): React.ReactNode {
    const def = AllBorders[this.props.type] as FancyBorderDef;
    const factionData = getFactionData(this.props.uiFactionID);

    let { includeTop, includeBottom, includeLeft, includeRight } = this.props;
    includeTop = includeTop ?? true;
    includeLeft = includeLeft ?? true;
    includeRight = includeRight ?? true;
    includeBottom = includeBottom ?? true;
    const borderSize = this.props.borderSize ?? def.defaultEdgeSize;
    const cornerSize = this.props.cornerSize ?? def.defaultCornerSize;

    const edgeInset = `calc(${cornerSize} * -0.39)`;
    const topEdgeInset = `calc(${cornerSize} * -0.51)`;

    const verticalEdgeContainerStyle: React.CSSProperties = {
      top: `calc(${cornerSize} - 3px)`,
      width: borderSize,
      height: `calc(100% - ${cornerSize}*2 + 6px)`
    };

    const horizontalEdgeContainerStyle: React.CSSProperties = {
      left: `calc(${cornerSize} - 3px)`,
      width: `calc(100% - ${cornerSize}*2 + 6px)`
    };

    const cornerStyle: React.CSSProperties = {
      width: cornerSize,
      height: cornerSize
    };

    const closeButton = this.getSlotCloseButton();
    const trCornerKey = this.getTopRightCornerKey(def);
    const trCornerStyle: React.CSSProperties = { ...cornerStyle, top: '0', right: '0' };

    return (
      <div
        className={DecorativeBorderRoot}
        style={{ top: topEdgeInset, left: edgeInset, right: edgeInset, bottom: edgeInset }}
      >
        {includeLeft && (
          <>
            {includeTop && (
              <img
                className={DecorativeCorner}
                style={{ ...cornerStyle, top: '0', left: '0' }}
                src={factionData[def.tlCornerKey as keyof FactionData] as string}
              />
            )}
            <div
              className={EdgeContainer}
              style={{
                ...verticalEdgeContainerStyle,
                left: `calc(${cornerSize} * 0.255)`
              }}
            >
              <div
                className={VerticalBorder}
                style={{
                  backgroundImage: `url(${factionData[def.lEdgeKey as keyof FactionData] as string})`,
                  minHeight: borderSize
                }}
              />
            </div>
            {includeBottom && (
              <img
                className={DecorativeCorner}
                style={{ ...cornerStyle, bottom: '0', left: '0' }}
                src={factionData[def.blCornerKey as keyof FactionData] as string}
              />
            )}
          </>
        )}

        {includeTop && (
          <div
            className={EdgeContainer}
            style={{
              ...horizontalEdgeContainerStyle,
              top: this.props.type === BorderType.FancyHeader ? 0 : `calc(${cornerSize} * 0.255)`,
              height: this.props.type === BorderType.FancyHeader ? cornerSize : borderSize
            }}
          >
            <div
              className={HorizontalBorder}
              style={{
                backgroundImage: `url(${factionData[def.tEdgeKey as keyof FactionData] as string})`,
                minWidth: borderSize
              }}
            />
          </div>
        )}
        {includeBottom && (
          <div
            className={EdgeContainer}
            style={{
              ...horizontalEdgeContainerStyle,
              height: borderSize,
              bottom: `calc(${cornerSize} * 0.255)`
            }}
          >
            <div
              className={HorizontalBorder}
              style={{
                backgroundImage: `url(${factionData[def.bEdgeKey as keyof FactionData] as string})`,
                minWidth: borderSize
              }}
            />
          </div>
        )}

        {includeRight && (
          <>
            {includeTop && (
              <>
                <img
                  className={DecorativeCorner}
                  style={trCornerStyle}
                  src={factionData[trCornerKey as keyof FactionData] as string}
                />
                {closeButton && this.renderSlotButtons(closeButton, trCornerStyle)}
              </>
            )}
            <div
              className={EdgeContainer}
              style={{
                ...verticalEdgeContainerStyle,
                right: `calc(${cornerSize} * 0.255)`
              }}
            >
              <div
                className={VerticalBorder}
                style={{
                  backgroundImage: `url(${factionData[def.rEdgeKey as keyof FactionData] as string})`,
                  minHeight: borderSize
                }}
              />
            </div>
            {includeBottom && (
              <img
                className={DecorativeCorner}
                style={{ ...cornerStyle, bottom: '0', right: '0' }}
                src={factionData[def.brCornerKey as keyof FactionData] as string}
              />
            )}
          </>
        )}
      </div>
    );
  }

  private renderSlotButtons(closeButton: CloseButtonDef, cornerStyle: React.CSSProperties): React.ReactNode {
    const factionData = getFactionData(this.props.uiFactionID);
    const slotButtons = this.props.slotButtons ?? [];
    const toCornerPercent = (px: number): string => `${(px / closeButton.cornerArtSizePx) * 100}%`;
    const toBoxStyle = (leftPx: number, topPx: number, sizePx: number): React.CSSProperties => ({
      left: toCornerPercent(leftPx),
      top: toCornerPercent(topPx),
      width: toCornerPercent(sizePx),
      height: toCornerPercent(sizePx)
    });
    const stepPx = closeButton.sizePx * (1 + SlotButtonGapRatio);
    const frameSizePx = (closeButton.sizePx * SlotFrameArtSizePx) / SlotFrameHoleSizePx;
    const frameInsetPx = (frameSizePx - closeButton.sizePx) / 2;

    const renderButton = (leftPx: number, imageURL: string, onClick: (() => void) | undefined): React.ReactNode => (
      <div
        className={SlotButton}
        style={toBoxStyle(leftPx, closeButton.topPx, closeButton.sizePx)}
        onMouseUp={this.onSlotButtonMouseUp.bind(this, onClick)}
      >
        <img className={SlotButtonImage} src={imageURL} />
      </div>
    );

    return (
      <div className={SlotButtonArea} style={cornerStyle}>
        {slotButtons.map((slotButton, index) => {
          const leftPx = closeButton.leftPx - (slotButtons.length - index) * stepPx;
          return (
            <React.Fragment key={slotButton.type}>
              <img
                className={SlotButtonFrame}
                style={toBoxStyle(leftPx - frameInsetPx, closeButton.topPx - frameInsetPx, frameSizePx)}
                src={factionData.windowSlotFrameImage}
              />
              {renderButton(leftPx, factionData[SlotButtonImageKeys[slotButton.type]], slotButton.onClick)}
            </React.Fragment>
          );
        })}
        {renderButton(closeButton.leftPx, factionData.windowCloseSlotImage, this.props.onClose)}
      </div>
    );
  }

  private onSlotButtonMouseUp(onClick: (() => void) | undefined): void {
    clientAPI.playGameSound(SoundEvents.PLAY_UI_GENERIC_CLOSEX);
    onClick?.();
  }

  private getBoxShadowStyle(): React.CSSProperties {
    const def = AllBorders[this.props.type] as BasicBorderDef;
    const factionData = getFactionData(this.props.uiFactionID);

    let style: React.CSSProperties = {};

    if ((def?.boxShadowColorKey?.length ?? 0) > 0) {
      style.boxShadow = `inset 0 0 0.5vmin 0.15vmin ${factionData[def.boxShadowColorKey as keyof FactionData]}`;
    }

    return style;
  }

  private renderResizingHandles(): React.ReactNode {
    if (this.props.resizing) {
      const { onSizeChanged, onSizeFinalized } = this.props.resizing;

      return (
        <ResizingHandles
          style={{ top: `${this.getTopBorderLiftVmin()}vmin` }}
          onSizeChanged={onSizeChanged}
          onSizeFinalized={onSizeFinalized}
        />
      );
    }
  }

  private getTopBorderLiftVmin(): number {
    const def = AllBorders[this.props.type];
    return def.category === BorderCategory.Fancy ? -3 : 0;
  }
}

const mapStateToProps = (state: RootState, ownProps: ReactProps): Props => {
  return {
    ...ownProps,
    uiFactionID: ownProps.factionIDOverride ?? state.hud.uiFactionID
  };
};

export const FactionBorder = connect(mapStateToProps)(AFactionBorder);
