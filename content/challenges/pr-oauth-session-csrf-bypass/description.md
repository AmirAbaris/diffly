# PR #418: OAuth Callback & Session Cookie Hardening

## Description

The OAuth login callback route and session cookie helper bind new sessions after authorization completes. The browser should land on the same account the user just approved at the identity provider.

## Threat Model

An attacker can steer a victim browser through a crafted authorization return URL. Session cookies may also reach scripts or foreign origins if attributes are wrong.