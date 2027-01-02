---
title: "iOS 27.3.1 Fixes an Exploited iPhone Flaw: Update Now"
description: "Apple's December 21 update closes a backup flaw it says may have been used in targeted attacks. See which iPhones get it and how to install it."
phones: [apple-iphone-17, apple-iphone-17e, google-pixel-11, samsung-galaxy-s26]
types: [/flagship-phones/]
short:
  - "Apple released iOS 27.3.1 on December 21, 2026 with three security fixes."
  - "One flaw, in the backup system, may already have been used against specific people."
  - "iPhone 11 and newer get the full update. The iPhone XS and XR get one fix in iOS 18.7.13."
  - "Still on iOS 27.0 through 27.2.1? A website attack on those versions has since been reported."
sources:
  - { name: "Apple: security content of iOS 27.3.1", url: "https://support.apple.com/en-us/150281" }
  - { name: "Apple: security content of iOS 18.7.13", url: "https://support.apple.com/en-us/150283" }
  - { name: "Apple: security content of iOS 27.3", url: "https://support.apple.com/en-us/150141" }
  - { name: "Apple security releases", url: "https://support.apple.com/en-us/100100" }
  - { name: "Apple: update your iPhone or iPad", url: "https://support.apple.com/en-us/118575" }
  - { name: "Apple: about Lockdown Mode", url: "https://support.apple.com/en-us/105120" }
  - { name: "Apple: secure AirDrop", url: "https://support.apple.com/guide/personal-safety/secure-airdrop-ips7d84d2cdc/web" }
  - { name: "CISA: two vulnerabilities added to its catalog", url: "https://www.cisa.gov/news-events/alerts/2026/12/22/cisa-adds-two-known-exploited-vulnerabilities-catalog" }
  - { name: "CISA: Known Exploited Vulnerabilities catalog data", url: "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json" }
  - { name: "iVerify: the d0wnp0ur exploit kit", url: "https://www.iverify.com/blog/attackers-build-d0wnp0ur-ios-27-exploit-kit" }
  - { name: "Calif: AirDrop research", url: "https://calif.io/research/airdrop" }
  - { name: "CyberScoop: Apple patches iPhone flaws", url: "https://cyberscoop.com/apple-patches-ios-27-3-1-zero-day-cve-2026-145459-mobilebackup/" }
date: "2026-12-31"
updated: "2027-01-02"
---
Apple released iOS 27.3.1 on December 21, 2026, and you should install it soon. It closes three security holes, and Apple has a report that one of them may already have been used in an attack.

That attack, if it happened, was aimed at particular people, not at everyone with an iPhone. You still want the fix. It's free, and waiting gains you nothing. Research published since the release adds two more reasons, covered below.

## What did Apple fix?

The serious one is in MobileBackup, the part of the system that handles backups. A booby-trapped database file, processed during a backup, could let someone run their own code on your phone. Apple now limits which folders those files can be handled from.

Apple's wording is careful. It has a report that the hole might have been used in what it calls an "extremely sophisticated" attack, on iOS versions older than 27.3. It doesn't name an attacker or a victim, and it doesn't say how many people were targeted.

The flaw is listed as CVE-2026-145459. Two researchers get the credit: Bill Marczak, from The Citizen Lab at the University of Toronto, and OpenAI's Maddie Stone.

The other two fixes matter too:

| Flaw | Where it is | What could happen |
| --- | --- | --- |
| CVE-2026-145459 | Backups | A crafted file could run code on the phone |
| CVE-2026-114015 | Encryption library | Someone well placed on the network could intercept traffic |
| CVE-2026-145443 | Safari's engine | A website could learn your IP address despite Private Relay |

According to CyberScoop, the network flaw actually has the highest severity score of the three, 8.1 out of 10. A score measures how bad a hole could be. It doesn't say anyone has used it.

## A website attack on older iOS 27 versions

On December 31, the security company iVerify reported a kit of attack code on live websites. It calls the kit d0wnp0ur, and it goes after iPhones on iOS 27.0 through 27.2.1.

Opening a website that loads it can be enough. You don't have to download or approve anything.

It doesn't use the backup flaw. It gets in through a hole in Safari's engine that Apple lists as fixed in iOS 27.3, on December 14.

iVerify calls the kit unreliable. In its tests the code read a harmless system file, and the company says it hasn't seen the kit take cookies, messages or passwords from any device.

Its advice is to update to iOS 27.3.1 or later. That gets you past this attack and adds the three December 21 fixes.

## The network flaw also reaches AirDrop

Calif, a security company, published research on December 24 about the second flaw in Apple's list, the one described as traffic interception. It says the same hole can be used to attack through AirDrop, even when AirDrop is set to Contacts Only.

In Calif's test, an iPhone running iOS 27.3 opened the attack file without anyone touching it. Apple's notes don't mention AirDrop.

iOS 27.3.1 closes that hole, and so does iOS 18.7.13 on the XS and XR, since it carries the same fix. Calif also says the update doesn't end every risk. Someone who has already broken into one of your devices and copied its AirDrop key could still send files to your others.

It also describes a second bug, still present in iOS 27.3.1, that lets a passing stranger collect the data needed to pose as you. Calif says using it that way depends on the hole the update closes, so update every device on your account.

If a device can't get the update, Calif advises turning AirDrop to Receiving Off. On an iPhone or iPad, go to Settings, then General, then AirDrop.

## Which iPhones get which update?

It depends on the age of your phone.

| Your iPhone | Update | Fixes listed by Apple |
| --- | --- | --- |
| iPhone 11 and later | iOS 27.3.1 | All three |
| iPhone XS, XS Max and XR | iOS 18.7.13 | The network flaw only |

If you have an XS or XR, install your update anyway. Apple's page for it lists neither the backup flaw nor the Safari one, and it doesn't say whether those older phones are exposed to them.

Here's a detail that's easy to miss. Apple's release list for December 21 shows no iOS 26 update for iPhones. The 26.7.5 release on that date is for older iPads.

So if you have an iPhone 11 or newer and stayed on an earlier version, iOS 27.3.1 is where Apple lists the backup fix. iPads have their own versions, so check yours too.

## Why the government flagged it

The Cybersecurity and Infrastructure Security Agency, known as CISA, added the backup flaw to its list of exploited vulnerabilities on December 22. That list is for holes with evidence of real use.

Federal civilian agencies got until December 25 to patch, according to CISA's catalog. The deadline doesn't apply to your personal phone. It does show how quickly officials wanted it closed.

## How to update your iPhone

Start with a backup, in iCloud or on a computer. Then plug the phone in and join Wi-Fi.

1. Open Settings.
2. Tap General, then Software Update.
3. If an update is waiting, tap Download and Install.

That same screen has Automatic Updates. Turn on Automatically Install and your iPhone can update overnight while it charges on Wi-Fi. It tells you before it installs.

Already on [iOS 27.3](/news/ios-27-3-new-features/) from December 14? You need this one as well. After installing, open Software Update again and check the version shown.

No room for the download? Your iPhone may offer to remove some apps for a while and put them back afterward. If the update doesn't show up at all, a Mac or a Windows PC can install it.

## Do you need Lockdown Mode?

Probably not. Apple offers Lockdown Mode for the very few people who could be singled out by advanced spyware because of who they are or what they do. Think of risks that come with certain jobs or public roles.

It has a cost. Most message attachments get blocked, some websites stop working properly and FaceTime calls are blocked unless you've called that person recently. Phone calls and plain texts still work.

If that sounds like your situation, update first. Then open Settings, tap Privacy & Security and choose Lockdown Mode. The phone restarts.

## If you're shopping for a phone

A patch like this is a good reminder to ask how long a phone will be looked after. Here are four current phones at their US list prices.

| Phone | List price | Published update promise |
| --- | --- | --- |
| [iPhone 17e](/phones/apple-iphone-17e/) | $699 | None listed on our page |
| [Google Pixel 11](/phones/google-pixel-11/) | $899 | 7 years |
| [iPhone 17](/phones/apple-iphone-17/) | $929 | None listed on our page |
| [Galaxy S26](/phones/samsung-galaxy-s26/) | $999.99 | 7 Android versions |

Google and Samsung put a figure in writing, though they count differently: years for the Pixel, Android versions for the Galaxy. We have no comparable number from Apple.

Apple's record still tells you something. The iPhone XS and XR got a security fix on December 21, even though they aren't on the list of iPhones for iOS 27. That fix is narrow, though, and past updates don't guarantee future ones. Our [guide to phone updates](/guides/how-long-do-phones-get-updates/) explains how to compare these promises.

Buying a used iPhone? Look at the model before the price. An iPhone 11 or later can run iOS 27.3.1 today, while an XR stops at the iOS 18 line.

## What we don't know yet

Apple hasn't explained how the attack reached its targets. Its notes also leave open whether a phone on iOS 27.3 could be attacked the same way, since the report concerns older versions.

You don't need those answers to act. Check your version today, and update the phones of anyone in your family who never taps that button.
