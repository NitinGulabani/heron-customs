import { SelectOption } from "./type";

/* -------------------------------------------------------------------------- */
/*                              Find By Value                                 */
/* -------------------------------------------------------------------------- */

const findOptionByValue = <T>(options: SelectOption<T>[], value?: T | null) => {
    return options.find((option) => option.value === value);
};

/* -------------------------------------------------------------------------- */
/*                             Selected Option                                */
/* -------------------------------------------------------------------------- */

const findSelectedOption = <T>(options: SelectOption<T>[], value?: T | null) => {
    return findOptionByValue(options, value);
};

/* -------------------------------------------------------------------------- */
/*                              Filter Options                                */
/* -------------------------------------------------------------------------- */

const filterOptions = <T>(options: SelectOption<T>[], keyword: string) => {
    if (!keyword.trim()) {
        return options;
    }

    const search = keyword.toLowerCase();

    return options.filter((option) => option.label.toLowerCase().includes(search));
};

/* -------------------------------------------------------------------------- */
/*                             Normalize Options                              */
/* -------------------------------------------------------------------------- */

const normalizeOptions = <T>(options: SelectOption<T>[]) => {
    return options.filter(Boolean);
};

/* -------------------------------------------------------------------------- */
/*                           Is Option Selected                               */
/* -------------------------------------------------------------------------- */

const isOptionSelected = <T>(option: SelectOption<T>, value?: T | null) => {
    return option.value === value;
};

export { findOptionByValue, findSelectedOption, filterOptions, normalizeOptions, isOptionSelected };
