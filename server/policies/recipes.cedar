@id("public")
permit (principal is User, action == Action::"view", resource is Recipe)
when { !resource.secret };

@id("owner")
permit (principal is User, action, resource is Recipe)
when { resource.owner == principal };

@id("head-baker")
permit (principal in Role::"head", action, resource is Recipe);

@id("secret-locked")
forbid (principal, action == Action::"edit", resource is Recipe)
when { resource.secret }
unless { principal in Role::"head" };
