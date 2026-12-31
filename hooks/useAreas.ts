'use client';

import { useQuery } from '@tanstack/react-query';
import { create } from 'zustand';
import { systemService, type LocationUnit } from '@/features/system/system.service';
import { codesOfProvince, type AreaFilter } from '@/lib/areas';
import { useTranslation } from '@/store/useLanguageStore';

type Named = { name: string; parent: string };

/** Names of the districts and wards seen so far, so a button can show them without asking again. */
const useNames = create<{ districts: Record<string, Named>; wards: Record<string, Named>; learn: (units: LocationUnit[], kind: 'districts' | 'wards') => void }>(set => ({
    districts: {},
    wards: {},
    learn: (units, kind) => set(state => ({ [kind]: { ...state[kind], ...Object.fromEntries(units.map(u => [u.code, { name: u.name, parent: u.parent_code || '' }])) } })),
}));

const byName = (a: LocationUnit, b: LocationUnit) => a.name.localeCompare(b.name, 'vi');
const NONE: LocationUnit[] = [];

/** Every province, old and new boundaries. Loaded once. */
export function useProvinces() {
    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ['locations'], queryFn: async () => (await systemService.getLocations()).sort(byName), staleTime: Infinity, gcTime: Infinity,
    });
    return { provinces: data || NONE, isLoading, isError, refetch };
}

/** What is inside a province or a district, in one version of the boundaries. */
export function useSubAreas(parent: string | null | undefined, version: 'old' | 'new') {
    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ['locations', parent],
        enabled: !!parent,
        staleTime: Infinity,
        queryFn: async () => {
            const units = (await systemService.getSubLocations(parent!)).sort(byName);
            // Under a province: new units are wards, old ones are districts.
            useNames.getState().learn(units.filter(u => u.version === 'new'), 'wards');
            if (parent!.length === 2) useNames.getState().learn(units.filter(u => u.version === 'old'), 'districts');
            return units;
        },
    });
    return { units: data?.filter(u => u.version === version) || NONE, isLoading, isError, refetch };
}

export interface Area {
    key: string;
    label: string;
    /** Province of a ward or a district. */
    parent?: string;
    /** The filter without this area. */
    without: (from: AreaFilter) => AreaFilter;
}

/** The chosen areas by name. Codes from a shared link are looked up once. */
export function useAreas(value: AreaFilter): Area[] {
    const { t } = useTranslation();
    const { provinces } = useProvinces();
    const { districts, wards } = useNames();
    const lost = { districts: value.districtCodes.filter(c => !districts[c]), wards: value.wardCodes.filter(c => !wards[c]) };
    useQuery({
        queryKey: ['location-names', lost.districts.join(), lost.wards.join()],
        enabled: lost.districts.length + lost.wards.length > 0,
        staleTime: Infinity,
        queryFn: async () => {
            const found = await systemService.getLocationNames(lost.districts, lost.wards);
            useNames.getState().learn(found.districts, 'districts');
            useNames.getState().learn(found.wards, 'wards');
            return found;
        },
    });

    const unknown = t(provinces.length ? 'pickers.location.other' : 'pickers.loading');
    const within = (area: Named | undefined, version: 'old' | 'new') => {
        if (!area) return unknown;
        const province = provinces.find(p => p.version === version && p.code === area.parent)?.name;
        return province ? `${area.name}, ${province}` : area.name;
    };
    const areas: Area[] = [];
    let left = value.provinceCodes;
    for (const province of provinces.filter(p => p.version === 'new')) {
        const codes = codesOfProvince(province.code);
        if (!codes.every(c => left.includes(c))) continue;
        left = left.filter(c => !codes.includes(c));
        areas.push({ key: `p${province.code}`, label: province.name, without: from => ({ ...from, provinceCodes: from.provinceCodes.filter(c => !codes.includes(c)) }) });
    }
    for (const code of left) {
        const name = provinces.find(p => p.version === 'old' && p.code === code)?.name;
        areas.push({ key: `p${code}`, label: name || unknown, without: from => ({ ...from, provinceCodes: from.provinceCodes.filter(c => c !== code) }) });
    }
    for (const code of value.districtCodes) {
        areas.push({ key: `d${code}`, label: within(districts[code], 'old'), parent: districts[code]?.parent, without: from => ({ ...from, districtCodes: from.districtCodes.filter(c => c !== code) }) });
    }
    for (const code of value.wardCodes) {
        areas.push({ key: `w${code}`, label: within(wards[code], 'new'), parent: wards[code]?.parent, without: from => ({ ...from, wardCodes: from.wardCodes.filter(c => c !== code) }) });
    }
    if (value.foreignLocation) {
        areas.push({ key: 'foreign', label: value.foreignLocation, without: from => ({ ...from, foreignLocation: '' }) });
    }
    return areas;
}
