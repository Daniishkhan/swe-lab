// Command sol1 runs the Sol 2 morning check with the code in package sol1.
//
// `make play` runs it for you once every checkpoint is green. You can also run
// it yourself from the kestrel folder:
//
//	go run ./cmd/sol1
package main

import (
	"fmt"

	"kestrel/sol1"
)

func main() {
	tanks := []int{82, 0, 47, 100, 13, 3, 64, 91}
	dome := [][]int{{1, 0, 2}, {0, 1, 1, 2, 0}, {1, 2, 0, 1, 9, 1, 0}, {0, 1, 1, 2, 0}, {2, 0, 1}}

	fmt.Println("Sol 2, 06:10. Kestrel Base wakes up. Nobody is holding a clipboard.")

	status, usable, leaking := sol1.MorningCheck(" 20.9 ", tanks, 10, 9)
	_, _, patched := sol1.MorningCheck(" 20.9 ", tanks, 10, 10)
	fmt.Printf("  Hab air             %s  (and a reading of 0.0 says: %s)\n", status, sol1.AirStatus(0, true))
	fmt.Printf("  Usable oxygen       %d kg across %d tanks\n", usable, len(tanks))

	holds, err := sol1.VentSteps(100, 20)
	if err != nil {
		fmt.Println("  Airlock             refused to vent:", err)
	} else {
		fmt.Println("  Airlock holds      ", holds)
	}

	if row, pos, found := sol1.FindLeak(dome, 5); found {
		fmt.Printf("  Dome leak           row %d, position %d\n", row, pos)
	} else {
		fmt.Println("  Dome leak           none")
	}

	if _, ok := sol1.ParseReading("ERR"); ok {
		fmt.Println(`  Rover packet "ERR"  accepted as a number. It should not be.`)
	} else {
		fmt.Println(`  Rover packet "ERR"  refused, as it should be`)
	}

	fmt.Printf("  Air, dome leaking   %d sols  (the ship lands on sol %d)\n", leaking, sol1.Horizon)
	fmt.Printf("  Air, dome patched   %d sols. The crew makes it.\n", patched)
}
