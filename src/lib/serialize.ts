// eslint-disable-next-line @typescript-eslint/no-explicit-any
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
