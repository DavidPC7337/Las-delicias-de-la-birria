export const safeSerialize = (data: any) => {
  return JSON.parse(
    JSON.stringify(data, (_, value) => {
      if (typeof value === "bigint") {
        return Number(value);
      }
      return value;
    }),
  );
};
