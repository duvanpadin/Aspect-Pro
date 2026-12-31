# Aspect-Pro

The public website for Aspect Pro. The landing page is in `index.html`. The Store and Support pages are in `store.html` and `support.html`. All assets use paths relative to the project, so the site works at `/Aspect-Pro/` and on a custom domain.

## GitHub Pages

In [Pages settings](https://github.com/duvanpadin/Aspect-Pro/settings/pages), choose **Deploy from a branch**, select **gh-pages** and **/ (root)**, then click **Save**. The files are ready to serve without a build step.

After the deployment finishes, open [Aspect Pro](https://duvanpadin.github.io/Aspect-Pro/) in a private browser window to verify public access. To publish later changes made on `main`, fast-forward `gh-pages` to the tested commit.

## Preview

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open [the local site](http://127.0.0.1:8000/). Check the TestFlight link, the app tabs, the screenshot viewer, and the navigation between all three pages.

The app artwork switches to the holiday designs during December in each visitor's local time. Account help links to Support. Sign in with Apple needs a separate server and is outside this static site.
