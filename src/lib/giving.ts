// The church's bank accounts, in the order the Give page lists them. The names
// are the banks' own, so they match what a giver sees when making a transfer.
/** All of them are held here. */
export const bank = "Providus Bank";

export const accounts: {
  name: string;
  number: string;
  currency: string;
  spoken: string;
}[] = [
  {
    name: "The Hopenation Church Intl.",
    number: "1306513926",
    currency: "NGN",
    spoken: "Nigerian naira",
  },
  {
    name: "The Hope Nation-Project Account",
    number: "1306544869",
    currency: "NGN",
    spoken: "Nigerian naira",
  },
  {
    name: "The Hopenation Church Intl.",
    number: "8506588073",
    currency: "USD",
    spoken: "US dollars",
  },
  {
    name: "The Hopenation Church Intl.",
    number: "1306513971",
    currency: "EUR",
    spoken: "euros",
  },
  {
    name: "The Hopenation Church Intl.",
    number: "1306513964",
    currency: "GBP",
    spoken: "British pounds",
  },
  {
    name: "The Hopenation-Hopefund",
    number: "1306544890",
    currency: "NGN",
    spoken: "Nigerian naira",
  },
];
