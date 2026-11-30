/** Makes user-typed text safe to use inside a MongoDB $regex search. */
export function escapeRegex(value: string): string {
    return value.slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}