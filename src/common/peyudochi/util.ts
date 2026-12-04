import { type LetterOption, HIRA, KATA, getSmallVowel } from "./letters";

const makeLetterList = (options: LetterOption[], prev: string, isFirst: boolean, isLast: boolean, easyMode: boolean) => {
  const letterList = [];
  for (const opt of options) {
    if (easyMode && opt.minor) continue;
    if (opt.notAfter && opt.notAfter.includes(prev)) continue;
    if (isFirst && opt.notFirst) continue;
    if (isLast && opt.notLast) continue;
    const weight = prev == "っ" ? (opt.afterTu ?? opt.weight) :
                    prev == "ん" ? (opt.afterN ?? opt.weight) : opt.weight;
    for (let i = 0; i < weight * 2; i++) {
      letterList.push(opt.letter);
    }
  }
  return letterList;
};

const randomPick = (list: string[]) => {
  const index = Math.floor(Math.random() * list.length);
  return list[index];
};

export const pickLetter = (options: LetterOption[], prev: string, isFirst: boolean, isLast: boolean, easyMode: boolean) => {
  const letterList = makeLetterList(options, prev, isFirst, isLast, easyMode);
  return randomPick(letterList);
};

const replaceLetters = (input: string, prevLetters: string[], replaceLetters: string[]) => {
  let result = input;
  for (let i = 0; i < prevLetters.length; i++) {
    result = result.replace(new RegExp(prevLetters[i], "g"), replaceLetters[i]);
  }
  return result;
};

export const toKatakana = (hiragana: string) => {
  return replaceLetters(hiragana, HIRA, KATA);
};

export const toHiragana = (hiragana: string) => {
  return replaceLetters(hiragana, KATA, HIRA);
};

export const replaceTempLetter = (letter: string, prevLetter: string) => {
  if (!prevLetter) return letter;
  return letter == "～" ? getSmallVowel(prevLetter) : letter;
};

export const peyudochiOne = (options: LetterOption[], length: number, easyMode: boolean) => {
  let prevLetter = "";
  const res = [];
  for (let j = 0; j < length; j++) {
    const pickedLetter = pickLetter(options, prevLetter, j == 0, j == length - 1, easyMode);
    const letter = replaceTempLetter(pickedLetter, prevLetter);
    prevLetter = pickedLetter;
    res.push(letter);
  }
  const hiragana = res.join("");
  return { hiragana, katakana: toKatakana(hiragana) };
};
