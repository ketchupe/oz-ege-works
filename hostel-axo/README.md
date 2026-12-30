# Hostel axonometric

Open preview.html directly in a browser. The viewer uses the two INT301 drawings and five animated pedestrians. Click the building to separate the six levels, then click a level to enlarge it. Use the floor buttons or arrow keys to move between levels. Escape returns to the overview and then to the facade.

## Add to the portfolio

Keep the hostel-axo directory together. From WIP/index.html load the script once and place the element where the drawing belongs.

```html
<script defer src="./hostel-axo/axo.js"></script>
<hostel-axo></hostel-axo>
```

For a chapter built by script.js, load the same script in the page head and use the following line in the chapter builder.

```js
section.append(document.createElement('hostel-axo'));
```

The viewer fills its parent width and defaults to one viewport in height. Override --axo-height on the element to change the height. It uses the site's --font-text value and scopes its own CSS inside a shadow root. No packages, build step or server are required.

The script resolves all seven WebPs relative to itself. The original 2953 x 11811 exploded drawing was divided at rows 1810, 3720, 5700, 7750 and 9920. Keep this registration if replacing the floor images.
