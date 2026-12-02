package sol1

// These tests are the judge for Sol 1. `make play` runs them in story order
// and shows you one failing check at a time; `go test ./sol1/` runs them all.
//
// They are ordinary Go tests, written the way most Go tests are written: a
// small table of inputs and wanted answers, and a loop over the table.

import (
	"slices"
	"testing"

	"kestrel/judge"
)

// The tank farm as Ines read it off on the morning of Sol 1.
var tankFarm = []int{82, 0, 47, 100, 13, 3, 64, 91}

// ---------------------------------------------------------------- 1. AirStatus

func TestAirStatus_ThreeBands(t *testing.T) {
	judge.Run(t, func() {
		cases := []struct {
			o2   float64
			want string
		}{
			{20.9, "ok"},
			{12, "low"},
			{30, "fire risk"},
		}
		for _, c := range cases {
			if got := AirStatus(c.o2, true); got != c.want {
				t.Errorf("AirStatus(%v, true) = %q, want %q", c.o2, got, c.want)
			}
		}
	})
}

func TestAirStatus_EdgesOfTheSafeBand(t *testing.T) {
	judge.Run(t, func() {
		cases := []struct {
			o2   float64
			want string
		}{
			{19.5, "ok"},
			{23.5, "ok"},
			{19.4, "low"},
			{23.6, "fire risk"},
		}
		for _, c := range cases {
			if got := AirStatus(c.o2, true); got != c.want {
				t.Errorf("AirStatus(%v, true) = %q, want %q (both ends of the band are safe)", c.o2, got, c.want)
			}
		}
	})
}

func TestAirStatus_ZeroIsAReadingAndMissingIsNot(t *testing.T) {
	judge.Run(t, func() {
		if got := AirStatus(0, true); got != "low" {
			t.Errorf("AirStatus(0, true) = %q, want %q: a reading of 0 is a hull breach, not a missing sensor", got, "low")
		}
		if got := AirStatus(0, false); got != "no reading" {
			t.Errorf("AirStatus(0, false) = %q, want %q", got, "no reading")
		}
		if got := AirStatus(20.9, false); got != "no reading" {
			t.Errorf("AirStatus(20.9, false) = %q, want %q: when ok is false the number means nothing, however healthy it looks", got, "no reading")
		}
	})
}

// ---------------------------------------------------------------- 2. UsableOxygen

func TestUsableOxygen_SkipsTanksUnderTheFloor(t *testing.T) {
	judge.Run(t, func() {
		if got := UsableOxygen(tankFarm, 5); got != 397 {
			t.Errorf("UsableOxygen(the tank farm, 5) = %d, want 397", got)
		}
		if got := UsableOxygen([]int{40, 3, 25}, 5); got != 65 {
			t.Errorf("UsableOxygen([40 3 25], 5) = %d, want 65", got)
		}
	})
}

func TestUsableOxygen_Edges(t *testing.T) {
	judge.Run(t, func() {
		cases := []struct {
			tanks []int
			want  int
			why   string
		}{
			{nil, 0, "no tanks at all"},
			{[]int{}, 0, "an empty tank farm"},
			{[]int{5}, 5, "a tank exactly at the floor still counts"},
			{[]int{4}, 0, "one tank under the floor"},
			{[]int{0, 0, 0}, 0, "three empty tanks"},
		}
		for _, c := range cases {
			if got := UsableOxygen(c.tanks, 5); got != c.want {
				t.Errorf("UsableOxygen(%v, 5) = %d, want %d (%s)", c.tanks, got, c.want, c.why)
			}
		}
	})
}

func TestUsableOxygen_FloorCanChangeAndTanksAreUntouched(t *testing.T) {
	judge.Run(t, func() {
		tanks := []int{10, 20, 30}
		before := slices.Clone(tanks)
		cases := []struct{ floor, want int }{{15, 50}, {0, 60}, {31, 0}}
		for _, c := range cases {
			if got := UsableOxygen(tanks, c.floor); got != c.want {
				t.Errorf("UsableOxygen(%v, %d) = %d, want %d", before, c.floor, got, c.want)
			}
		}
		if !slices.Equal(tanks, before) {
			t.Errorf("the tank list was %v and is now %v: read the tanks, do not change them", before, tanks)
		}
	})
}

// ---------------------------------------------------------------- 3. VentSteps

func TestVentSteps_EndsOnZero(t *testing.T) {
	judge.Run(t, func() {
		cases := []struct {
			pressure, step int
			want           []int
		}{
			{100, 20, []int{100, 80, 60, 40, 20, 0}},
			{100, 30, []int{100, 70, 40, 10, 0}},
			{90, 20, []int{90, 70, 50, 30, 10, 0}},
		}
		for _, c := range cases {
			got, err := VentSteps(c.pressure, c.step)
			if err != nil {
				t.Errorf("VentSteps(%d, %d) returned an error for a sensible request: %v", c.pressure, c.step, err)
			} else if !slices.Equal(got, c.want) {
				t.Errorf("VentSteps(%d, %d) = %v, want %v (the last hold must be 0, or the door opens with air still inside)", c.pressure, c.step, got, c.want)
			}
		}
	})
}

func TestVentSteps_SmallPressures(t *testing.T) {
	judge.Run(t, func() {
		cases := []struct {
			pressure, step int
			want           []int
		}{
			{0, 20, []int{0}},
			{15, 20, []int{15, 0}},
			{20, 20, []int{20, 0}},
			{40, 40, []int{40, 0}},
		}
		for _, c := range cases {
			got, err := VentSteps(c.pressure, c.step)
			if err != nil {
				t.Errorf("VentSteps(%d, %d) returned an error for a sensible request: %v", c.pressure, c.step, err)
			} else if !slices.Equal(got, c.want) {
				t.Errorf("VentSteps(%d, %d) = %v, want %v", c.pressure, c.step, got, c.want)
			}
		}
	})
}

func TestVentSteps_EveryPressureAndStep(t *testing.T) {
	judge.Run(t, func() {
		for pressure := 0; pressure < 130; pressure++ {
			for _, step := range []int{1, 7, 20, 50} {
				got, err := VentSteps(pressure, step)
				if err != nil {
					t.Errorf("VentSteps(%d, %d) returned an error for a sensible request: %v", pressure, step, err)
					return
				}
				if !soundVent(got, pressure, step) {
					t.Errorf("VentSteps(%d, %d) = %v: it must start at %d, drop by at most %d each time, and hold at 0 exactly once, at the end", pressure, step, got, pressure, step)
					return
				}
			}
		}
	})
}

// soundVent reports whether holds is a safe venting sequence.
func soundVent(holds []int, pressure, step int) bool {
	if len(holds) == 0 || holds[0] != pressure || holds[len(holds)-1] != 0 {
		return false
	}
	for i := 1; i < len(holds); i++ {
		drop := holds[i-1] - holds[i]
		if drop <= 0 || drop > step {
			return false
		}
	}
	return true
}

func TestVentSteps_RefusesNonsense(t *testing.T) {
	judge.Run(t, func() {
		cases := []struct {
			pressure, step int
			why            string
		}{
			{-1, 20, "a negative pressure is a broken gauge"},
			{100, 0, "a step of 0 never gets anywhere"},
			{100, -20, "a negative step would raise the pressure"},
			{0, 0, "a step of 0 is invalid even when pressure is already 0"},
			{0, -5, "a negative step is invalid even when pressure is 0"},
		}
		for _, c := range cases {
			got, err := VentSteps(c.pressure, c.step)
			if err == nil {
				t.Errorf("VentSteps(%d, %d) = %v, nil; want nil, error (%s)", c.pressure, c.step, got, c.why)
			} else if got != nil {
				t.Errorf("VentSteps(%d, %d) = %v, %v; when returning an error, return nil for the slice", c.pressure, c.step, got, err)
			}
		}
	})
}

// ---------------------------------------------------------------- 4. FindLeak

func TestFindLeak_FirstInWalkingOrder(t *testing.T) {
	judge.Run(t, func() {
		cases := []struct {
			panels   [][]int
			limit    int
			row, pos int
		}{
			{[][]int{{1, 2}, {0, 9, 7}}, 5, 1, 1},
			{[][]int{{1, 8}, {9, 1}}, 5, 0, 1},
			{[][]int{{7}}, 5, 0, 0},
			{[][]int{{1, 3}, {4, 2}}, 2, 0, 1},
			{[][]int{{10, 11}, {15, 20}}, 12, 1, 0},
		}
		for _, c := range cases {
			row, pos, found := FindLeak(c.panels, c.limit)
			if !found || row != c.row || pos != c.pos {
				t.Errorf("FindLeak(%v, %d) = %d, %d, %v, want %d, %d, true (stop at the FIRST leak above limit: break only leaves the inner loop)", c.panels, c.limit, row, pos, found, c.row, c.pos)
			}
		}
	})
}

func TestFindLeak_RowsOfDifferentLengths(t *testing.T) {
	judge.Run(t, func() {
		dome := [][]int{{1, 0, 2}, {0, 1, 1, 2, 0}, {1, 2, 0, 1, 9, 1, 0}, {0, 1, 1, 2, 0}, {2, 0, 1}}
		if row, pos, found := FindLeak(dome, 5); !found || row != 2 || pos != 4 {
			t.Errorf("FindLeak(the dome, 5) = %d, %d, %v, want 2, 4, true", row, pos, found)
		}
		gaps := [][]int{{}, {1, 1}, {}, {0, 0, 6}}
		if row, pos, found := FindLeak(gaps, 5); !found || row != 3 || pos != 2 {
			t.Errorf("FindLeak(%v, 5) = %d, %d, %v, want 3, 2, true", gaps, row, pos, found)
		}
		shorterLater := [][]int{{1, 2, 3}, {4}, {0, 9}}
		if row, pos, found := FindLeak(shorterLater, 8); !found || row != 2 || pos != 1 {
			t.Errorf("FindLeak(%v, 8) = %d, %d, %v, want 2, 1, true (each row has its own length)", shorterLater, row, pos, found)
		}
	})
}

func TestFindLeak_WhenNothingLeaks(t *testing.T) {
	judge.Run(t, func() {
		cases := []struct {
			panels [][]int
			limit  int
			why    string
		}{
			{nil, 5, "no dome at all"},
			{[][]int{{}, {}, {}}, 5, "three empty rows"},
			{[][]int{{1, 2, 3}, {4, 5}}, 5, "a reading exactly at the limit is not a leak"},
			{[][]int{{6, 7, 8}, {9}}, 10, "limit is a parameter, not hardcoded to 5"},
		}
		for _, c := range cases {
			if row, pos, found := FindLeak(c.panels, c.limit); found {
				t.Errorf("FindLeak(%v, %d) = %d, %d, true, want found to be false (%s)", c.panels, c.limit, row, pos, c.why)
			}
		}
	})
}

// ---------------------------------------------------------------- 5. ParseReading

func TestParseReading_GoodPackets(t *testing.T) {
	judge.Run(t, func() {
		cases := []struct {
			text string
			want float64
		}{
			{"20.9", 20.9},
			{" 20.9 \n", 20.9},
			{"\t20.9\r\n", 20.9},
			{"21", 21},
			{"0", 0},
		}
		for _, c := range cases {
			got, ok := ParseReading(c.text)
			if !ok || got != c.want {
				t.Errorf("ParseReading(%q) = %v, %v, want %v, true", c.text, got, ok, c.want)
			}
		}
	})
}

func TestParseReading_BadPackets(t *testing.T) {
	judge.Run(t, func() {
		for _, text := range []string{"", "ERR", "20,9", "   ", "twenty"} {
			if got, ok := ParseReading(text); ok {
				t.Errorf("ParseReading(%q) = %v, true, want ok to be false: that text is not a number", text, got)
			}
		}
	})
}

// ---------------------------------------------------------------- 6. SolsOfAir

func TestSolsOfAir_WithoutTheGreenhouse(t *testing.T) {
	judge.Run(t, func() {
		cases := []struct{ oxygen, want int }{{397, 39}, {400, 40}, {10, 1}, {9, 0}, {0, 0}}
		for _, c := range cases {
			if got := SolsOfAir(c.oxygen, 10, 0, 400); got != c.want {
				t.Errorf("SolsOfAir(%d, 10, 0, 400) = %d, want %d", c.oxygen, got, c.want)
			}
		}
	})
}

func TestSolsOfAir_WithTheGreenhouse(t *testing.T) {
	judge.Run(t, func() {
		cases := []struct {
			oxygen, burn, regrow, want int
			why                        string
		}{
			{30, 10, 4, 4, "30, 24, 18, 12: four sols start with at least 10 kg; the fifth would start with 6"},
			{100, 10, 4, 16, "the tanks lose 6 kg a sol"},
			{397, 10, 9, 388, "the tanks lose 1 kg a sol"},
			{5, 10, 50, 0, "no sol can start on 5 kg, however good the greenhouse is"},
		}
		for _, c := range cases {
			if got := SolsOfAir(c.oxygen, c.burn, c.regrow, 400); got != c.want {
				t.Errorf("SolsOfAir(%d, %d, %d, 400) = %d, want %d (%s)", c.oxygen, c.burn, c.regrow, got, c.want, c.why)
			}
		}
	})
}

func TestSolsOfAir_StopsAtTheHorizon(t *testing.T) {
	judge.Run(t, func() {
		cases := []struct{ oxygen, burn, regrow, horizon, want int }{
			{50, 10, 10, 400, 400},
			{50, 10, 12, 30, 30},
			{1000, 10, 0, 25, 25},
			{50, 10, 10, 0, 0},
		}
		for _, c := range cases {
			if got := SolsOfAir(c.oxygen, c.burn, c.regrow, c.horizon); got != c.want {
				t.Errorf("SolsOfAir(%d, %d, %d, %d) = %d, want %d (never count past the horizon)", c.oxygen, c.burn, c.regrow, c.horizon, got, c.want)
			}
		}
	})
}

// ---------------------------------------------------------------- 7. MorningCheck

func TestMorningCheck_PutsItTogether(t *testing.T) {
	judge.Run(t, func() {
		status, usable, sols := MorningCheck(" 20.9 ", tankFarm, 10, 0)
		if status != "ok" || usable != 397 || sols != 39 {
			t.Errorf(`MorningCheck(" 20.9 ", the tank farm, 10, 0) = %q, %d, %d, want "ok", 397, 39`, status, usable, sols)
		}
	})
}

func TestMorningCheck_BadRadioAndGreenhouse(t *testing.T) {
	judge.Run(t, func() {
		cases := []struct {
			text         string
			tanks        []int
			burn, regrow int
			status       string
			usable, sols int
		}{
			{"ERR", tankFarm, 10, 9, "no reading", 397, 388},
			{"", []int{4, 3}, 10, 0, "no reading", 0, 0},
			{"12.0", []int{50}, 10, 10, "low", 50, 400},
			{"0", tankFarm, 10, 9, "low", 397, 388},
		}
		for _, c := range cases {
			status, usable, sols := MorningCheck(c.text, c.tanks, c.burn, c.regrow)
			if status != c.status || usable != c.usable || sols != c.sols {
				t.Errorf("MorningCheck(%q, %v, %d, %d) = %q, %d, %d, want %q, %d, %d", c.text, c.tanks, c.burn, c.regrow, status, usable, sols, c.status, c.usable, c.sols)
			}
		}
	})
}
