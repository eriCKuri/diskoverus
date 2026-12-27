"""Rebuilds everything that is made from the content files. Run from the repo root:  python3 build_site.py"""
import build_light, build_layout, build_news, build_posts, build_images, build_security
build_light.main(); build_layout.main(); build_news.main(); build_posts.main(); build_images.main(); build_security.main()
