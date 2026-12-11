export const MAX_CATEGORY_NAME_LENGTH = 100;

export function validateCategoryName(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "Informe o nome da categoria.";
  if (Array.from(trimmed).length > MAX_CATEGORY_NAME_LENGTH) {
    return `O nome deve ter no máximo ${MAX_CATEGORY_NAME_LENGTH} caracteres.`;
  }
  return null;
}
