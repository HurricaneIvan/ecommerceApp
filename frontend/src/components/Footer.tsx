export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <p className="footer__note">
          Squirrel Enterprise is a demo storefront built on the <code>ecom-application</code> Spring
          Boot API. Product names, pricing and imagery are illustrative.
        </p>
        <p className="footer__copy">
          Copyright © {new Date().getFullYear()} Squirrel Enterprise. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
