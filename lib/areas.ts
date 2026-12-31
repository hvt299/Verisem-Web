/** The areas of a search: any of these provinces, districts (old boundaries), wards (new boundaries) or a place abroad. */
export interface AreaFilter {
    provinceCodes: string[];
    districtCodes: string[];
    wardCodes: string[];
    foreignLocation: string;
}

export const NO_AREA: AreaFilter = { provinceCodes: [], districtCodes: [], wardCodes: [], foreignLocation: '' };

/**
 * Provinces merged on 1/7/2025: code of the province today → codes of the provinces it is made of.
 * Jobs and companies saved before that day keep the old code, so a search for a province of today
 * sends every old code too. Each new code is one of its own old codes, so the groups never overlap.
 */
const MERGED: Record<string, string[]> = {
    '08': ['08', '02'], '15': ['15', '10'], '19': ['19', '06'], '24': ['24', '27'], '25': ['25', '26', '17'], '31': ['31', '30'],
    '33': ['33', '34'], '37': ['37', '35', '36'], '44': ['44', '45'], '48': ['48', '49'], '51': ['51', '62'], '52': ['52', '64'],
    '56': ['56', '58'], '66': ['66', '54'], '68': ['68', '67', '60'], '75': ['75', '70'], '79': ['79', '74', '77'], '80': ['80', '72'],
    '82': ['82', '87'], '86': ['86', '83', '84'], '91': ['91', '89'], '92': ['92', '93', '94'], '96': ['96', '95'],
};

/** Codes to search for a province of today. */
export const codesOfProvince = (code: string): string[] => MERGED[code] || [code];

/** The province of today that an old province belongs to. */
export const provinceToday = (oldCode: string): string => Object.keys(MERGED).find(code => MERGED[code].includes(oldCode)) || oldCode;

export const POPULAR_PROVINCES = ['01', '79', '48', '92', '31'];
