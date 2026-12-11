export function calculateCreationCost(width: number, length: number) {
    return width * length * 0.025;
}

export function calculateUpdateCost(numberOfModifies: number) {
    return numberOfModifies * 0.35;
}
