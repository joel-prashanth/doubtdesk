const p = (title, difficulty, functionName, params, description, cases) => ({
  title,
  difficulty,
  functionName,
  description,
  starterCode: `function ${functionName}(${params}) {\n  // your code here\n}`,
  testCases: cases.map(([args, expected]) => ({ args, expected })),
});

module.exports = [
  p("Sum of an array", "easy", "sumArray", "numbers", "Return the sum of all numbers in the array. An empty array sums to 0.", [
    [[[1, 2, 3]], 6], [[[]], 0], [[[-5, 5, 10]], 10],
  ]),
  p("Count the vowels", "easy", "countVowels", "text", "Return how many vowels (a, e, i, o, u) the text has, ignoring case.", [
    [["hello"], 2], [["SKY"], 0], [["Aeiou"], 5],
  ]),
  p("Reverse the words", "easy", "reverseWords", "sentence", "Return the sentence with its words in reverse order. Words are separated by single spaces.", [
    [["we love code"], "code love we"], [["solo"], "solo"],
  ]),
  p("First repeated number", "medium", "firstRepeat", "numbers", "Return the first number that appears a second time, or null if nothing repeats.", [
    [[[2, 5, 1, 5, 2]], 5], [[[1, 2, 3]], null], [[[7, 7]], 7],
  ]),
  p("Balanced brackets", "medium", "isBalanced", "text", "Return true if every bracket in ()[]{} is closed in the right order.", [
    [["([]{})"], true], [["(]"], false], [["(("], false], [[""], true],
  ]),
];
