const p = (topic, difficulty, title, functionName, params, description, cases) => ({
  topic,
  difficulty,
  title,
  functionName,
  description,
  starterCode: `function ${functionName}(${params}) {\n  // your code here\n}`,
  testCases: cases.map(([args, expected]) => ({ args, expected })),
});

// Listed in the order students see them.
module.exports = [
  p("Arrays", "easy", "Sum of an array", "sumArray", "numbers", "Return the sum of all numbers in the array. An empty array sums to 0.", [
    [[[1, 2, 3]], 6], [[[]], 0], [[[-5, 5, 10]], 10],
  ]),
  p("Arrays", "easy", "Largest number", "largest", "numbers", "Return the largest number in the array. The array has at least one number.", [
    [[[3, 9, 2]], 9], [[[-7, -2, -9]], -2], [[[4]], 4],
  ]),
  p("Loops", "easy", "FizzBuzz list", "fizzBuzz", "n", 'Return an array for the numbers 1 to n. Use "Fizz" for multiples of 3, "Buzz" for multiples of 5, "FizzBuzz" for both, and the number itself otherwise.', [
    [[3], [1, 2, "Fizz"]], [[5], [1, 2, "Fizz", 4, "Buzz"]], [[15], [1, 2, "Fizz", 4, "Buzz", "Fizz", 7, 8, "Fizz", "Buzz", 11, "Fizz", 13, 14, "FizzBuzz"]],
  ]),
  p("Strings", "easy", "Count the vowels", "countVowels", "text", "Return how many vowels (a, e, i, o, u) the text has, ignoring case.", [
    [["hello"], 2], [["SKY"], 0], [["Aeiou"], 5],
  ]),
  p("Strings", "easy", "Reverse the words", "reverseWords", "sentence", "Return the sentence with its words in reverse order. Words are separated by single spaces.", [
    [["we love code"], "code love we"], [["solo"], "solo"],
  ]),
  p("Strings", "easy", "Palindrome check", "isPalindrome", "text", "Return true if the text reads the same backwards. Ignore case, spaces and punctuation.", [
    [["Madam"], true], [["A man, a plan, a canal: Panama"], true], [["hello"], false],
  ]),
  p("Arrays", "easy", "Remove duplicates", "unique", "items", "Return a new array with duplicates removed, keeping the first appearance of each value in order.", [
    [[[1, 2, 2, 3, 1]], [1, 2, 3]], [[["a", "a"]], ["a"]], [[[]], []],
  ]),
  p("Math", "easy", "Factorial", "factorial", "n", "Return n! for a whole number n from 0 to 12.", [
    [[0], 1], [[5], 120], [[10], 3628800],
  ]),
  p("Hash maps", "medium", "First repeated number", "firstRepeat", "numbers", "Return the first number that appears a second time, or null if nothing repeats.", [
    [[[2, 5, 1, 5, 2]], 5], [[[1, 2, 3]], null], [[[7, 7]], 7],
  ]),
  p("Stacks", "medium", "Balanced brackets", "isBalanced", "text", "Return true if every bracket in ()[]{} is closed in the right order.", [
    [["([]{})"], true], [["(]"], false], [["(("], false], [[""], true],
  ]),
  p("Hash maps", "medium", "Two sum", "twoSum", "numbers, target", "Return the indexes [i, j], with i < j, of the two numbers that add up to target. Exactly one such pair exists.", [
    [[[2, 7, 11, 15], 9], [0, 1]], [[[3, 2, 4], 6], [1, 2]], [[[3, 3], 6], [0, 1]],
  ]),
  p("Hash maps", "medium", "Valid anagram", "isAnagram", "a, b", "Return true if the two lowercase words use exactly the same letters the same number of times.", [
    [["listen", "silent"], true], [["rat", "car"], false], [["aab", "abb"], false],
  ]),
  p("Two pointers", "medium", "Merge sorted arrays", "mergeSorted", "a, b", "Merge two arrays that are already sorted in ascending order into one sorted array.", [
    [[[1, 4, 6], [2, 3, 7]], [1, 2, 3, 4, 6, 7]], [[[], [1]], [1]], [[[5, 5], [5]], [5, 5, 5]],
  ]),
  p("Binary search", "medium", "Binary search", "search", "numbers, target", "The array is sorted in ascending order. Return the index of target, or -1 if it is missing.", [
    [[[1, 3, 5, 7, 9], 7], 3], [[[1, 3, 5], 2], -1], [[[], 4], -1],
  ]),
  p("Arrays", "medium", "Rotate an array", "rotate", "numbers, k", "Return the array rotated to the right by k steps. k can be larger than the array length.", [
    [[[1, 2, 3, 4, 5], 2], [4, 5, 1, 2, 3]], [[[1, 2], 5], [2, 1]], [[[], 3], []],
  ]),
  p("Sliding window", "medium", "Longest unique substring", "longestUnique", "text", "Return the length of the longest substring with no repeated characters.", [
    [["abcabcbb"], 3], [["bbbb"], 1], [["pwwkew"], 3], [[""], 0],
  ]),
  p("Dynamic programming", "medium", "Climbing stairs", "climbStairs", "n", "You climb 1 or 2 steps at a time. Return how many different ways there are to reach step n, where n is from 1 to 40.", [
    [[2], 2], [[3], 3], [[10], 89], [[40], 165580141],
  ]),
  p("Dynamic programming", "hard", "Maximum subarray", "maxSubarray", "numbers", "Return the largest sum of any non-empty run of neighbouring numbers.", [
    [[[-2, 1, -3, 4, -1, 2, 1, -5, 4]], 6], [[[-3, -1, -2]], -1], [[[5, 4, -1, 7, 8]], 23],
  ]),
  p("Intervals", "hard", "Merge intervals", "mergeIntervals", "intervals", "Each interval is [start, end]. Merge the ones that overlap or touch and return them sorted by start.", [
    [[[[1, 3], [2, 6], [8, 10]]], [[1, 6], [8, 10]]], [[[[4, 5], [1, 4]]], [[1, 5]]], [[[]], []],
  ]),
  p("Dynamic programming", "hard", "Fewest coins", "fewestCoins", "coins, amount", "Return the fewest coins needed to make amount, using each coin value as often as you like. Return -1 if it cannot be made.", [
    [[[1, 2, 5], 11], 3], [[[2], 3], -1], [[[1], 0], 0], [[[1, 3, 4], 6], 2],
  ]),
].map((problem, i) => ({ ...problem, order: i + 1 }));
