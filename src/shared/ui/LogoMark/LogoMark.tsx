'use client';

import { forwardRef, type Ref, type SVGProps } from 'react';
import {
  LOGO_LEFT_PATH,
  LOGO_PATH_D,
  LOGO_RIGHT_PATH,
  LOGO_TOP_PATH,
  LOGO_VIEWBOX,
} from '@/shared/config/logo';

interface LogoMarkProps extends SVGProps<SVGSVGElement> {
  pathClassName?: string;
  fillsClassName?: string;
  pathRef?: Ref<SVGPathElement>;
}

export const LogoMark = forwardRef<SVGSVGElement, LogoMarkProps>(
  function LogoMark({ pathClassName, fillsClassName, pathRef, ...rest }, ref) {
    return (
      <svg
        ref={ref}
        viewBox={LOGO_VIEWBOX}
        fill="none"
        shapeRendering="crispEdges"
        xmlns="http://www.w3.org/2000/svg"
        {...rest}
      >
        <g className={fillsClassName}>
          <path d={LOGO_TOP_PATH} fill="currentColor" />
          <path d={LOGO_LEFT_PATH} fill="currentColor" fillOpacity="0.62" />
          <path d={LOGO_RIGHT_PATH} fill="currentColor" fillOpacity="0.36" />
        </g>
        {(pathRef || pathClassName) && (
          <path ref={pathRef} className={pathClassName} d={LOGO_PATH_D} fill="none" />
        )}
      </svg>
    );
  },
);
