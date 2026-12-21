const tracks = Object.values(
  import.meta.glob("./assets/anthem.{mp3,wav,ogg}", {
    eager: true,
    query: "?url",
    import: "default",
  }),
) as string[];
const lyrics = Object.values(
  import.meta.glob("./assets/anthem-lyrics.txt", {
    eager: true,
    query: "?raw",
    import: "default",
  }),
) as string[];
const constitutions = Object.values(
  import.meta.glob("./assets/constitution.txt", {
    eager: true,
    query: "?raw",
    import: "default",
  }),
) as string[];
export const anthem = { audio: tracks[0], lyrics: lyrics[0] };
export const constitution = constitutions[0];
