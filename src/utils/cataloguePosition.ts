let checkpoint: { path: string; top: number } | null = null;

export function rememberCataloguePosition(path: string, top: number) {
    checkpoint = { path, top: Math.max(0, top) };
}

export function getCataloguePosition(path: string): number | undefined {
    return checkpoint?.path === path ? checkpoint.top : undefined;
}

export function clearCataloguePosition() {
    checkpoint = null;
}
