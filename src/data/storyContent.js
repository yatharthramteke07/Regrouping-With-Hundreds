export const STORY_PANELS = [
  {
    id: 1,
    character: 'Oliver',
    title: "Morning at the Biscuit Factory",
    quote: "364 biscuits + 275 biscuits = ?",
    mascotMsg: "Let's help Oliver and Ruby count all their biscuits! 🍪",
    text: "Oliver packed three hundred and sixty-four biscuits in the morning. Ruby packed two hundred and seventy-five more in the afternoon. They wanted to find out how many biscuits they had altogether!",
    style: 'statement',
    placeholder: 'FACTORY_MORNING.jpg',
    placeholderLabel: 'Oliver at biscuit packing table, morning scene',
    aspectRatio: '16/9'
  },
  {
    id: 2,
    character: 'Oliver',
    title: "Step 1: Line Up & Add Ones",
    quote: "4 Ones + 5 Ones = 9 Ones",
    mascotMsg: "Always start from the Ones column on the right! 👉",
    text: "Let's line them up in columns. Hundreds, Tens, and Ones. Start from the ones.",
    style: 'instruction',
    placeholder: 'COLUMN_ONES.png',
    placeholderLabel: 'Column layout showing ones calculation (4 + 5 = 9)',
    aspectRatio: '4/3'
  },
  {
    id: 3,
    character: 'Oliver',
    title: "Step 2: Regroup 13 Tens",
    quote: "13 Tens = 1 Hundred + 3 Tens",
    mascotMsg: "Ten tens trade for 1 big Hundred flat! Carry the 1! ⚡",
    text: "Six tens plus seven tens equals thirteen tens! That is more than nine, so we need to regroup. We trade ten tens for one hundred and carry it to the hundreds column.",
    style: 'thinking',
    placeholder: 'REGROUP_TENS.png',
    placeholderLabel: 'Animation of 13 tens regrouping to 1 hundred + 3 tens',
    aspectRatio: '16/9'
  },
  {
    id: 4,
    character: 'Oliver',
    title: "Step 3: Add the Hundreds!",
    quote: "364 + 275 = 639 Biscuits!",
    mascotMsg: "3 + 2 + 1 carried = 6 Hundreds! Great job! 🎉",
    text: "Three hundreds plus two hundreds plus one more equals six hundreds. The answer is six hundred and thirty-nine! Oliver and Ruby have six hundred and thirty-nine biscuits!",
    style: 'celebration',
    placeholder: 'FINAL_ANSWER.png',
    placeholderLabel: 'Completed addition column showing 639',
    aspectRatio: '16/9'
  },
  {
    id: 5,
    character: 'Ruby',
    title: "Afternoon Shipping Challenge",
    quote: "732 biscuits − 468 biscuits = ?",
    mascotMsg: "Let's help Ruby subtract to find how many biscuits remain! 📦",
    text: "Ruby had seven hundred and thirty-two biscuits ready to ship. She needed to send four hundred and sixty-eight of them. How many would she have left?",
    style: 'statement',
    placeholder: 'SUBTRACT_STORY.jpg',
    placeholderLabel: 'Ruby counting biscuits for shipping, afternoon scene',
    aspectRatio: '16/9'
  },
  {
    id: 6,
    character: 'Ruby',
    title: "Step 1: Borrow 1 Ten for Ones",
    quote: "12 Ones − 8 Ones = 4 Ones",
    mascotMsg: "2 is smaller than 8, so borrow 1 Ten to make 12 Ones! ✂️",
    text: "Two ones minus eight ones — we cannot do that! We need to borrow a ten from the tens column. Now we have twelve ones. Twelve minus eight equals four ones.",
    style: 'thinking',
    placeholder: 'BORROW_TENS.png',
    placeholderLabel: 'Tens column borrowing animation, ones become 12',
    aspectRatio: '16/9'
  },
  {
    id: 7,
    character: 'Ruby',
    title: "Step 2: Borrow 1 Hundred for Tens",
    quote: "12 Tens − 6 Tens = 6 Tens",
    mascotMsg: "2 Tens isn't enough for 6 Tens — borrow 1 Hundred! 💡",
    text: "After lending one ten, we only have two tens left. Two tens minus six tens — we cannot do that either! We borrow one hundred from the hundreds column. Now we have twelve tens. Twelve tens minus six tens equals six tens.",
    style: 'thinking',
    placeholder: 'BORROW_HUNDREDS.png',
    placeholderLabel: 'Hundreds column borrowing, tens become 12',
    aspectRatio: '16/9'
  },
  {
    id: 8,
    character: 'Ruby',
    title: "Step 3: Finish the Hundreds!",
    quote: "732 − 468 = 264 Biscuits Left!",
    mascotMsg: "6 Hundreds − 4 Hundreds = 2 Hundreds. Ruby did it! 🏆",
    text: "Six hundreds, minus one hundred we lent, minus four hundreds equals two hundreds. So seven hundred and thirty-two minus four hundred and sixty-eight equals two hundred and sixty-four. Ruby has two hundred and sixty-four biscuits left!",
    style: 'celebration',
    placeholder: 'SUBTRACT_ANSWER.png',
    placeholderLabel: 'Completed subtraction column showing 264',
    aspectRatio: '16/9'
  }
];
