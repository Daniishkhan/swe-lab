// Package sol1 is the software Kestrel Base lost in the storm, rebuilt on Sol 1.
//
// The story, and the Go each function needs, are in episodes/s1e01.html.
// Keep `make play` running in a terminal: it tells you what is still broken
// every time you save this file.
package sol1

const (
	// RegulatorFloor is the least a tank can hold, in kg, and still feed the regulator.
	RegulatorFloor = 5
	// Horizon is how many sols away the resupply ship is.
	Horizon = 400
)

// AirStatus turns the hab's oxygen reading into one word the alarm can act on.
//
//	ok is false        -> "no reading"  (sensor unplugged: o2 means nothing)
//	o2 below 19.5      -> "low"
//	19.5 through 23.5  -> "ok"          (both ends are safe)
//	o2 above 23.5      -> "fire risk"
//
// A reading of 0 with ok true is a real reading, and the worst one: "low".
func AirStatus(o2 float64, ok bool) string {
	panic("not started")
}

// UsableOxygen adds up the tanks the regulator can still draw from: every tank
// holding at least floor kilograms. It reads tanks and never changes them.
//
//	UsableOxygen([]int{82, 0, 47, 100, 13, 3, 64, 91}, 5) == 397
func UsableOxygen(tanks []int, floor int) int {
	panic("not started")
}

// VentSteps lists the pressures, in kPa, that the airlock holds at while it
// vents: it starts at pressure, drops by step each time, and always finishes
// on exactly 0. A negative pressure, or a step below 1, gets nil and an error.
//
//	VentSteps(100, 20) gives [100 80 60 40 20 0], nil
//	VentSteps(90, 20)  gives [90 70 50 30 10 0], nil
//	VentSteps(0, 20)   gives [0], nil
//
// RECOVERED from the airlock controller ROM (K. Vega) — buggy!
// Last year's incident note: "Last hold was 20 kPa. Door released. Two cracked visors."
// Diagnose why it fails on even pressures, odd pressures, and bad inputs, then fix it.
func VentSteps(pressure, step int) ([]int, error) {
	if step <= 0 {
		return []int{0}, nil
	}
	var holds []int
	for p := pressure; p > 0; p -= step {
		holds = append(holds, p)
	}
	return holds, nil
}

// FindLeak walks the greenhouse dome row by row, left to right, and reports
// the first panel whose reading is above limit: its row, its position in that
// row, and true. Rows have different lengths, and a row can be empty. A reading
// equal to limit is not a leak. When no panel is leaking, the last answer is false.
//
//	FindLeak([][]int{{1, 2}, {0, 9, 7}}, 5) gives 1, 1, true
//
// RECOVERED from the greenhouse sensor board (K. Vega) — buggy!
// It compiles, but sends repair crews to the wrong panel, flags normal seepage
// at the limit, and fails on rows of different lengths. Diagnose and fix it.
func FindLeak(panels [][]int, limit int) (int, int, bool) {
	row, pos, found := 0, 0, false
	for r := range panels {
		for c := 0; c < len(panels[0]); c++ {
			if panels[r][c] >= limit {
				row, pos, found = r, c, true
				break
			}
		}
	}
	return row, pos, found
}

// ParseReading turns a line of radio text into a number, and says whether it
// could: the second answer is false when the text is not a number ("", "ERR",
// "20,9"). Spaces, tabs, and line endings around a good number are forgiven.
//
//	ParseReading(" 20.9 ") gives 20.9, true
//	ParseReading("ERR")    gives false as its second answer
func ParseReading(text string) (float64, bool) {
	panic("not started")
}

// SolsOfAir counts how many sols the crew can breathe. A sol can start only
// while at least burn kilograms are left; the crew uses burn, then the
// greenhouse gives back regrow. The count never goes past horizon.
//
//	SolsOfAir(397, 10, 0, 400) == 39
//	SolsOfAir(30, 10, 4, 400)  == 4
func SolsOfAir(oxygen, burn, regrow, horizon int) int {
	panic("not started")
}

// MorningCheck is the whole routine, built from the functions above. It
// returns three answers, in this order: the air status for the radioed oxygen
// reading, the usable oxygen in the tanks (using RegulatorFloor), and how many
// sols that oxygen gives this crew (counting no further than Horizon).
//
//	MorningCheck(" 20.9 ", tanks, 10, 0) gives "ok", 397, 39
func MorningCheck(radioText string, tanks []int, burn, regrow int) (string, int, int) {
	panic("not started")
}
