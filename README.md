# ADHD-Reminder

Mała aplikacja na macOS, która trzyma w pamięci jedno zadanie nad którym właśnie pracujesz i co jakiś czas pokazuje je na górze ekranu.

Nie używa powiadomień systemowych i nie generuje żadnych dźwięków. Nad paskiem menu głównego monitora, około 10% od prawej krawędzi, na chwilę pojawia się pasek:

```
Pracujesz nad:
tutaj opis Twojego zadania
```

Pasek nie zabiera fokusu z otwartych okien. Po kilku sekundach znika sam.

## Do czego to jest

Pomaga wrócić do 'tej jednej rzeczy', kiedy uwaga odpłynie. Wpisujesz, nad czym pracujesz, a aplikacja przypomina Ci o tym.

## Co potrafi

- Ustalasz JEDNO zadanie nad którym chcesz pracować
- Przypomnienie możliwe co 30 sekund do 10 minut (skok co 30 sekund). Domyślnie co 5 minut.
- Czas wyświetlania od 2 do 30 sekund. Domyślnie 4 sekundy.
- Kolor tła paska. Domyślnie czarny. Jasne tło przełącza tekst na ciemny.
- Ikona na pasku menu i w Docku. Opcja "tylko pasek systemowy, bez Docka" pozbywa się ikony w Docku
- Zamknięcie okna zamyka konfigurację. Aplikacja dalej działa.
- Kliknięcie ikony w Docku, ikony na pasku menu (tam koło zegarka) albo samego paska z zadaniem otwiera konfigurację.
- Po kliknięciu "Pracuj!" przycisk pokazuje komunikat "Zapisano", okno się chowa, a zadanie zostaje zapamiętane.

## Budowanie

Do zbudowania potrzebny jest [tinyjs](https://tinyjs.app/), co najmniej wersja 0.42.3.

```sh
tinyjs build
open "dist/ADHD-Reminder.app"
```

Aplikacja buduje się na Apple Silicon (arm64).
