import type { LEVEL_TYPE } from "./enum";

type ValueOf<T> = T[keyof T];

export type LevelType = ValueOf<typeof LEVEL_TYPE>;

export type Level = {
    priority: number;
    color: string;
}