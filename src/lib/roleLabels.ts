const ROLE_LABELS: Record<string, string> = {
  "Cocinero Comida": "Cocinero",
  "Cocinero Bebidas": "Barman",
};

export const roleLabel = (rol: string): string => ROLE_LABELS[rol] ?? rol;
