
function RandColor() {
    const colorArray = [
        "red",
        "green",
        "blue",
        "orange",
        "purple",
        "yellow",
        "pink",
        "teal",
        "navy",
        "maroon",
        "lime",
        "cyan",
        "magenta",
        "gold",
        "coral",
        "indigo",
        "violet",
        "turquoise",
        "salmon",
        "brown"
      ];
    const i = Math.floor(Math.random() * colorArray.length);
    return (
        colorArray[i]
    )
};
export default RandColor