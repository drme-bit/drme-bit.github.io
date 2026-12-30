/*  drme-bit pixel isometric cube + floating bit — single source for the SVG mark.  */

/** Stepped outer pixel contour + detached top-right bit (used for stroke-draw intro). */
export const LOGO_PATH_D =
  'M45 25H75V35H85V45H95V55H105V85H95V95H85V105H45V95H35V85H25V45H35V35H45ZM95 15H105V25H95Z';

/** Top lit pixel face + floating bit (100% tone). */
export const LOGO_TOP_PATH =
  'M95 15H105V25H95ZM45 25H75V35H85V45H95V55H85V65H75V75H65V65H55V55H25V45H35V35H45Z';

/** Left mid-shaded pixel face (62% tone). */
export const LOGO_LEFT_PATH = 'M25 55H55V65H65V105H45V95H35V85H25Z';

/** Right deep-shaded pixel face (36% tone). */
export const LOGO_RIGHT_PATH = 'M85 55H105V85H95V95H85V105H65V75H75V65H85Z';

export const LOGO_VIEWBOX = '0 0 120 120';
