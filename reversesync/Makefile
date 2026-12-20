include $(TOPDIR)/rules.mk

PKG_NAME:=reversesync
PKG_VERSION:=1.0.2
PKG_RELEASE:=1
PKG_LICENSE:=MIT

include $(INCLUDE_DIR)/package.mk

define Package/reversesync
  SECTION:=net
  CATEGORY:=Network
  TITLE:=GL.iNet client names from your DNS server's reverse DNS
  URL:=https://github.com/Pulpyyyy/reversesync
  DEPENDS:=+curl
  PKGARCH:=all
endef

define Package/reversesync/description
  Names the devices on the Clients page of a GL.iNet router after the
  reverse DNS (PTR) records of your own DNS server, for networks where
  DHCP and DNS run on another machine. Adds a page under Applications.
endef

define Build/Compile
endef

define Package/reversesync/install
	$(INSTALL_DIR) $(1)/usr/sbin $(1)/etc/init.d $(1)/usr/share/reversesync $(1)/lib/upgrade/keep.d
	$(INSTALL_BIN) ./files/usr/sbin/reversesync $(1)/usr/sbin/
	$(INSTALL_BIN) ./files/etc/init.d/reversesync $(1)/etc/init.d/
	# Default settings, copied to /etc/config by postinst (see below)
	$(INSTALL_DATA) ./files/usr/share/reversesync/config $(1)/usr/share/reversesync/
	# Reinstall after a firmware upgrade (option persist)
	$(INSTALL_BIN) ./files/usr/share/reversesync/restore $(1)/usr/share/reversesync/
	$(INSTALL_DATA) ./files/lib/upgrade/keep.d/reversesync $(1)/lib/upgrade/keep.d/
	# Page under Applications in the GL.iNet admin panel
	$(INSTALL_DIR) $(1)/usr/share/oui/menu.d $(1)/usr/lib/oui-httpd/rpc $(1)/www/views
	$(INSTALL_DATA) ./files/usr/share/oui/menu.d/reversesync.json $(1)/usr/share/oui/menu.d/
	$(INSTALL_DATA) ./files/usr/lib/oui-httpd/rpc/reversesync $(1)/usr/lib/oui-httpd/rpc/
	gzip -9n -c ./ui/gl-sdk4-ui-reversesync.common.js > $(1)/www/views/gl-sdk4-ui-reversesync.common.js.gz
endef

# The settings are not part of the package: postinst creates
# /etc/config/reversesync from the defaults when it does not exist, and never
# touches an existing one: no "reversesync.apk-new" next to it after an
# update. Up to 1.0.1 the file belonged to the package: preinst keeps a copy
# in case the package manager removes it while updating from those versions.
#
# 1. Settings of technitium-sync (the former name of this package) are taken
#    over once, on a fresh configuration, and the old service is stopped.
# 2. nginx keeps the RPC modules in memory. On GL firmware 4.11, "reload"
#    does not replace the workers: only "restart" (the admin panel is gone
#    for 2-3 seconds) loads the new version of the module. Done only when
#    the module changed (preinst notes its checksum) or is new: an update
#    that leaves it alone does not cut the admin panel.
# 3. The service is (re)started last, once the admin API answers again.
define Package/reversesync/preinst
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] && exit 0
[ -f /etc/config/reversesync ] && cp -p /etc/config/reversesync /tmp/reversesync.config.keep
rm -f /tmp/reversesync.rpc.md5
[ -f /usr/lib/oui-httpd/rpc/reversesync ] && md5sum /usr/lib/oui-httpd/rpc/reversesync > /tmp/reversesync.rpc.md5
exit 0
endef

define Package/reversesync/postinst
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] && exit 0
if [ ! -f /etc/config/reversesync ]; then
	if [ -f /tmp/reversesync.config.keep ]; then
		cp -p /tmp/reversesync.config.keep /etc/config/reversesync
	else
		cp /usr/share/reversesync/config /etc/config/reversesync
	fi
fi
rm -f /tmp/reversesync.config.keep /etc/config/reversesync.apk-new
if [ -f /etc/config/technitium-sync ] && [ -z "$$(uci -q get reversesync.main.dns_server)" ]; then
	for o in enabled dns_server interval strip_domain url token router_url username password verbose; do
		v=$$(uci -q get technitium-sync.main.$$o) && uci set reversesync.main.$$o="$$v"
	done
	for l in source zone; do
		v=$$(uci -q get technitium-sync.main.$$l) || continue
		uci -q delete reversesync.main.$$l
		for i in $$v; do uci add_list reversesync.main.$$l="$$i"; done
	done
	uci commit reversesync
	if [ -x /etc/init.d/technitium-sync ]; then
		/etc/init.d/technitium-sync stop >/dev/null 2>&1
		/etc/init.d/technitium-sync disable >/dev/null 2>&1
	fi
	echo "Settings taken over from technitium-sync: remove it with \"apk del technitium-sync\""
fi
md5sum -c -s /tmp/reversesync.rpc.md5 2>/dev/null || /etc/init.d/nginx restart >/dev/null 2>&1
rm -f /tmp/reversesync.rpc.md5
/etc/init.d/reversesync restart >/dev/null 2>&1
exit 0
endef

# The settings stay (remove /etc/config/reversesync by hand to forget them);
# the reinstall script goes.
define Package/reversesync/postrm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] && exit 0
rm -f /etc/uci-defaults/99-reversesync-restore
exit 0
endef

$(eval $(call BuildPackage,reversesync))
