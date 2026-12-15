/** Deleting for good asks for the name typed exactly (spaces around it are forgiven). */
export const confirmsName = (typed: string, name: string) => typed.trim() === name;
