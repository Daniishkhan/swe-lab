// Package judge holds the helpers that the episode tests share.
//
// You never need to edit this package, but you are welcome to read it.
// By the end of Season 3 you will be able to write every line of it.
package judge

import (
	"fmt"
	"os"
	"runtime"
	"testing"
	"time"
)

// Limit is how long one test may run before it is treated as a loop with no exit.
const Limit = 2 * time.Second

// notStarted is what every function panics with until you write it.
const notStarted = "not started"

// Run calls f and catches the three ways a function can fail without ever
// returning a wrong answer: it was never written, it crashed, or it never
// finished. Each becomes an ordinary test failure, so one broken function
// cannot hide the results of the others.
//
// Inside f, report problems with t.Errorf (not t.Fatalf): f runs on its own
// goroutine so that Run can give up waiting for it.
func Run(t *testing.T, f func()) {
	t.Helper()
	crashed := make(chan any, 1)
	go func() {
		defer func() { crashed <- recover() }()
		f()
	}()
	select {
	case r := <-crashed:
		switch {
		case r == nil:
			// f returned normally; whatever it reported with t.Errorf stands.
		case r == notStarted:
			t.Fatalf("not started: replace the panic line with your code")
		default:
			t.Fatalf("your code stopped with a panic: %v", r)
		}
	case <-time.After(Limit):
		t.Fatalf("never finished: stopped waiting after %v. A loop with no way out?", Limit)
	}
}

// A loop that appends forever would fill the machine's memory long before any
// time limit helped. This watchdog ends the whole test run first.
func init() {
	go func() {
		var m runtime.MemStats
		for {
			time.Sleep(20 * time.Millisecond)
			runtime.ReadMemStats(&m)
			if m.HeapAlloc > 256<<20 {
				fmt.Println("\nJUDGE-STOP: your code used more than 256 MB of memory, so the tests were stopped. A loop that keeps appending and never ends?")
				os.Exit(1)
			}
		}
	}()
}
