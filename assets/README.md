# Drop-in images

Menu cards and gallery tiles take a photograph through a CSS custom property.
Save a file at the path below and it appears — no code change. If a file is
absent the layer fails to load and the designed charcoal treatment underneath
shows instead, so there are never broken images.

## Menu card headers  (16:9 crops, 1200x675 or larger)

    assets/menu/charcoal.jpg     Charcoal Shawarma board
    assets/menu/veg.jpg          Veg Shawarma
    assets/menu/fries.jpg        Fries
    assets/menu/tea.jpg          Tea & Coffee
    assets/menu/shakes.jpg       Shakes

## Gallery tiles  (1600px on the long edge or larger)

    assets/gallery/coals.jpg     the charcoal, glowing        (tall tile)
    assets/gallery/roll.jpg      a roll being closed
    assets/gallery/spit.jpg      chicken on the spit
    assets/gallery/counter.jpg   the counter at night         (wide tile)
    assets/gallery/fries.jpg     fries / sides
    assets/gallery/drinks.jpg    shakes, tea, coffee

## Where to get them

Instagram serves its images from a signed CDN that returns HTTP 403 to anything
but a logged-in browser session, so the photos cannot be pulled down
programmatically. Save them by hand instead:

  1. open instagram.com/goldflamemysore while logged in
  2. open a post, save the image at full size
  3. crop to roughly the ratio noted above and save it under the filename listed

Use pictures Gold Flame owns. Photos that customers uploaded to the Google
listing belong to those customers, not to the business.
