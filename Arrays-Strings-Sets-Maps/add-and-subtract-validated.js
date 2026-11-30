function addSubtractArray(arr) {
    // ---- Input validation (inner helper, so the file still has one top-level function) ----
    function validate(input) {
        if (!Array.isArray(input)) {
            return 'Error: input must be an array.';
        }
        if (input.length === 0) {
            return 'Error: array must not be empty.';
        }
        for (let i = 0; i < input.length; i++) {
            if (!Number.isInteger(input[i])) {
                // Quote strings so "2" is distinguishable from 2; String() keeps NaN readable.
                const shown = typeof input[i] === 'string' ? `"${input[i]}"` : String(input[i]);
                return `Error: element at index ${i} (${shown}) is not an integer.`;
            }
        }
        return null; // valid
    }

    const error = validate(arr);
    if (error) {
        console.log(error);
        return;
    }

    // ---- Same logic as add-and-subtract.js ----
    let sumOriginal = 0;
    let sumModified = 0;
    const modified = [];

    for (let i = 0; i < arr.length; i++) {
        const value = arr[i];
        sumOriginal += value;

        // "=== 0" works for negatives too (-5 % 2 is -1, not 1).
        const newValue = value % 2 === 0 ? value + i : value - i;
        modified.push(newValue);
        sumModified += newValue;
    }

    console.log(modified);
    console.log(`Sum original: ${sumOriginal}`);
    console.log(`Sum modified: ${sumModified}`);
}

// Valid inputs (same as the original task)
addSubtractArray([5, 15, 23, 56, 35]);
addSubtractArray([-5, 11, 3, 0, 2, 4]);

// Invalid inputs
addSubtractArray('1, 2, 3');
addSubtractArray([]);
addSubtractArray([1, 2.5, 3]);
addSubtractArray([1, '2', 3]);
addSubtractArray([1, NaN]);
