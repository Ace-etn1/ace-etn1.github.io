<img src="https://i.imgur.com/ZG4gSnb.jpeg" alt="demo"/>

# Photography ![OpenCollective](https://opencollective.com/photography/tiers/backer/badge.svg?label=backer&color=brightgreen)
A jekyll website for photographers

## FX rate

Open **Links → FX rate**. Refresh checks the RBA's [F11.1 CSV](https://www.rba.gov.au/statistics/tables/csv/f11.1-data.csv). Each row shows the currency code and its latest published rate per A$1. The last successful check is shown in Sydney time. Reopening the page restores the last successful result saved in that browser.

### Run locally

Use Node.js 24 LTS, npm and Python 3. Start each terminal in the repository root.

1. Start the Worker in the first terminal. It runs locally and needs internet access to the RBA.

   ```powershell
   cd _workers/fx-rate
   npm ci
   npm run dev
   ```

2. Serve the frontend from the second terminal.

   ```powershell
   python -m http.server 8000 --bind 127.0.0.1
   ```

3. Open [Links](http://127.0.0.1:8000/links.html), select **FX rate** and click **Refresh**. The local Worker also serves [the JSON result](http://127.0.0.1:8787/rates). To use a different Worker port, change the dev command and `localEndpoint` in [the frontend config](assets/fx-rate/config.js).

### Deploy the Worker and frontend

1. Create a [Cloudflare account](https://dash.cloudflare.com/sign-up). In **Workers & Pages**, choose your account's `workers.dev` subdomain if prompted. You can use this address with the site's existing GitHub Pages domain. [Cloudflare subdomain guide](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
2. From the repository root, run the following commands and approve Wrangler's sign-in in your browser. The deploy command prints the Worker's HTTPS URL. [Cloudflare CLI guide](https://developers.cloudflare.com/workers/get-started/guide/)

   ```powershell
   cd _workers/fx-rate
   npm ci
   npx wrangler login
   npm run deploy
   ```

3. Set `productionEndpoint` in [config.js](assets/fx-rate/config.js) to the printed URL with `/rates` appended, for example `https://rba-fx-rates.YOUR-SUBDOMAIN.workers.dev/rates`. Open that endpoint and confirm it returns eight rates.
4. Commit the FX page, its assets, the Links card, the Worker folder and this README. Push them to the site's existing Pages publishing branch. If setting up Pages for the first time, choose **Settings → Pages → Deploy from a branch**, select the branch containing the site (currently `master` in this checkout), choose **/(root)** and save. [GitHub Pages guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
5. Open **Links → FX rate** on the published site and click **Refresh**. Frontend links and assets are relative, so the page also works under a repository subpath. After changing Worker code, run `npm run deploy` again from `_workers/fx-rate`.

### Verify a refresh

Run `npm test` from `_workers/fx-rate` to check series mapping and fallback across dates. In the browser, click Refresh twice. If the RBA data is unchanged, the second check updates the check time and keeps the displayed rates. Stop the Worker, then click Refresh again. The failure message should appear while the previous values and successful check time stay visible. Reopen the page at the same address to confirm the saved result is restored.

## Highlights
1. Easy setup and you get a website of your own for __free__. No web hosting charges too.
2. To add new pictures, you need to just upload them. __No code__ changes required.
3. And, my favorite, you get to see EXIF data like __aperture, shutter speed, iso__ etc. when you click on any image, automagically. Moreover, you can customize this as per your needs.

## Quick Start
If you know a tad about tech and love taking pictures then this open-source project may help you setup a website to showcase
all your creations without effort. And not just that, with this you need not pay a single dime to host your website as
it's hosted by GitHub for __free__.

**Just follow the below steps and your website would be live in no time:**

1. Fork this repo by hitting the `Fork` button at the top right corner.
2. Enable github pages from the repo settings.
3. Upload your pictures to `images/fulls` and `images/thumbs` directory. _You can do that on github.com itself or you can clone and push the images to your repo._
4. Add your own custom domain in `CNAME` file or just remove the file if you don't own a domain and use the default domain that github provides ([yourusername].github.io/photography).
5. Update `baseurl` field in `_config.yml` file with whatever domain you used in step 4.
6. And that's it, your website is set. To view, go to [photography.rampatra.com](http://photography.rampatra.com) (or whatever you have in the CNAME file) and if you don't have one, you can go to [[yourusername].github.io/photography](http://yourusername.github.io/photography)

And, of course, you don't want my name at the bottom to show up. You can change it in `_config.yml` file as well as a few other settings like your social links, google analytics, etc. Just do not forget to [build the website](#build-the-website) after you make the changes.

## Run the website locally to test
1. `$ cd photography` - go to the project directory
2. `$ bundle install` - install gems
3. Change the `baseurl` in `_config.yml`
4. `$ bundle exec jekyll serve` - start/run the website

### Build the website
1. `$ cd photography` - go to the project directory
2. `$ npm install` - install all npm dependencies
3. `$ gulp` - minify css, js, resize images, etc.

Note: You only need to build the website if you make changes such as replacing the images, modifying the css styles, etc.
 
## ProTips

### Resize Images
I have made this as a [npm](https://www.npmjs.com) package with [gulp](http://gulpjs.com/) to __automate image resizing
and thumbnail generation__. So if you're lazy like me then you can just do the following before you push your images to github.

1. Fork and clone the project to your computer
2. Go inside the project `$ cd photography`
3. Install all dependencies by `$ npm install`
4. Copy all your pictures (possibly jpg, the largest size available, straight from your camera) and put it inside `images` directory
5. Run `$ gulp resize` to resize the images and to generate thumbnails automatically
6. Push your changes to github.com by `$ git add --all` and `$ git commit -m "a nice commit message"` and then finally `$ git push origin master`

### Contact Form
You can make the contact form work without the need of any server-side code. Just follow this [article on github](https://github.com/dwyl/html-form-send-email-via-google-script-without-server) which uses a simple google script to send emails or to upload to a google spreadsheet when someone submits the form.

## Credits
Thanks to [AJ](https://twitter.com/ajlkn) for the website template which I enhanced for [jekyll](http://jekyllrb.com/).

## Backers

Thank you to all our backers! 🙏 [[Become a backer](https://opencollective.com/photography#backers)]

<a href="https://opencollective.com/photography#backers" target="_blank"><img src="https://opencollective.com/photography/backers.svg?width=890"></a>

<!-- <a href="https://www.buymeacoffee.com/rampatra" target="_blank"><img src="https://www.buymeacoffee.com/assets/img/custom_images/orange_img.png" alt="Buy Me A Coffee" style="height: auto !important;width: auto !important;" ></a> -->

## Sponsors

Proudly sponsored by [Presentify](http://presentify.compzets.com?ref=GitHub), [ToDoBar](http://todobar.compzets.com?ref=GitHub), and [BrowserStack](https://www.browserstack.com?ref=RamPatra). Support this project by becoming a sponsor. Your logo will show up here with a link to your website. [[Become a sponsor](https://opencollective.com/photography#sponsors)]

<table>
    <tr>
        <td>
            <a href="https://presentify.compzets.com/" target="_blank"><img src="https://presentify.compzets.com/assets/img/presentify/app-icon-512.png" width="150" height="150"></a>
        </td>
        <td>
            <a href="https://todobar.compzets.com/" target="_blank"><img src="https://todobar.compzets.com/assets/img/todobar/app-icon-512.png" width="150" height="150"></a>
        </td>
        <td>
            <a href="https://www.browserstack.com?ref=RamPatra" target="_blank"><img src="https://i.imgur.com/LqI8CO1.png" width="130" height="130"></a>
        </td>
    </tr>
</table>

<a href="https://opencollective.com/photography#sponsors" target="_blank"><img src="https://opencollective.com/photography/sponsors.svg?width=890"></a>

---

_P.S. For any queries or concerns, you can reach out to me on [Twitter](https://twitter.com/ram__patra). I'll try my best to help 🙏._

Test
