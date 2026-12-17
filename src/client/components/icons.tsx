import type { JSX } from '@solidjs/web';
import type { IconNode } from 'lucide';

import { dynamic, For } from '@solidjs/web';
import {
  Bug,
  ChevronDown,
  Hand,
  Layers,
  Maximize2,
  Monitor,
  Moon,
  MousePointer2,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  ZoomIn,
  ZoomOut,
} from 'lucide';

type IconProps = {
  size?: number;
  class?: string;
};

function renderLucide(icon: IconNode, props: IconProps): JSX.Element {
  return (
    <svg
      width={props.size ?? 15}
      height={props.size ?? 15}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width={2}
      stroke-linecap="round"
      stroke-linejoin="round"
      class={props.class}
      aria-hidden="true"
    >
      <For each={icon}>
        {([tag, attrs]) => {
          const Tag = dynamic(() => {
            return tag;
          });
          return <Tag {...attrs} />;
        }}
      </For>
    </svg>
  );
}

export function IconPanelLeftOpen(props: IconProps): JSX.Element {
  return renderLucide(PanelLeftOpen, props);
}

export function IconPanelLeftClose(props: IconProps): JSX.Element {
  return renderLucide(PanelLeftClose, props);
}

export function IconHand(props: IconProps): JSX.Element {
  return renderLucide(Hand, props);
}

export function IconMousePointer(props: IconProps): JSX.Element {
  return renderLucide(MousePointer2, props);
}

export function IconSun(props: IconProps): JSX.Element {
  return renderLucide(Sun, props);
}

export function IconMoon(props: IconProps): JSX.Element {
  return renderLucide(Moon, props);
}

export function IconMonitor(props: IconProps): JSX.Element {
  return renderLucide(Monitor, props);
}

export function IconZoomIn(props: IconProps): JSX.Element {
  return renderLucide(ZoomIn, props);
}

export function IconZoomOut(props: IconProps): JSX.Element {
  return renderLucide(ZoomOut, props);
}

export function IconMaximize(props: IconProps): JSX.Element {
  return renderLucide(Maximize2, props);
}

export function IconLayers(props: IconProps): JSX.Element {
  return renderLucide(Layers, props);
}

export function IconBug(props: IconProps): JSX.Element {
  return renderLucide(Bug, props);
}

export function IconChevronDown(props: IconProps): JSX.Element {
  return renderLucide(ChevronDown, props);
}
