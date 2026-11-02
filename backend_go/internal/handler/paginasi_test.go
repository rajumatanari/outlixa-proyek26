package handler

import "testing"

func TestPolaLike(t *testing.T) {
	if got := polaLike("%"); got != "%\\%%" {
		t.Fatalf("polaLike(%%) = %q, mau %q", got, "%\\%%")
	}
	if got := polaLike(`a_b\c%`); got != `%a\_b\\c\%%` {
		t.Fatalf("polaLike(gabungan) = %q", got)
	}
}
