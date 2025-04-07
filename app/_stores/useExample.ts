import { atom, useAtom } from "jotai";
import { Example } from "../_types/example";

export const exampleAtom = atom<Example[]>([]);

export const useExample = () => {
  const [examples, setExamples] = useAtom(exampleAtom);

  return { examples, setExamples };
};
